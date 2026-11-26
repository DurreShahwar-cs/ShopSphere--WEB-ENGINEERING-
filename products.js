/**
 * ShopSphere - Shop Product Listing, Filtering & Sorting (js/products.js)
 * Fetches products from DummyJSON API and combines search, category filtering,
 * and sorting seamlessly while keeping each product's exact image intact.
 */

const productContainer = document.getElementById("shop-products");
const searchInput = document.getElementById("search-input");
const filterContainer = document.getElementById("category-filters");
const sortSelect = document.getElementById("sort-products");
const resultsCountEl = document.getElementById("results-count");

window.allProducts = [];
let activeCategory = "all";
let searchQuery = "";
let activeSort = "default";

function getProductImageUrl(product) {
    if (!product || typeof product !== "object") return "";
    if (typeof product.thumbnail === "string" && product.thumbnail.trim() !== "") {
        return product.thumbnail.trim();
    }
    if (Array.isArray(product.images)) {
        const found = product.images.find(img => typeof img === "string" && img.trim() !== "");
        if (found) return found.trim();
    }
    return "";
}

function getFallbackProductImage(product) {
    const label = escapeHTML(String((product && product.title) || "Product").slice(0, 26));
    const cat = escapeHTML(String((product && product.category) || "ShopSphere"));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="400" height="240" fill="#f1f5f9"/><rect x="145" y="52" width="110" height="86" rx="14" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><circle cx="200" cy="95" r="22" fill="#cbd5e1"/><text x="200" y="172" text-anchor="middle" fill="#1e293b" font-family="Arial, sans-serif" font-size="14" font-weight="bold">${label}</text><text x="200" y="196" text-anchor="middle" fill="#64748b" font-family="Arial, sans-serif" font-size="11">${cat}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

async function loadProducts() {
    if (!productContainer) return;

    productContainer.innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Loading ShopSphere catalog...</p>
        </div>
    `;

    try {
        const response = await fetch("https://dummyjson.com/products?limit=100");
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        window.allProducts = (data.products || []).map(product => ({
            ...product,
            thumbnail: getProductImageUrl(product)
        }));

        const urlParams = new URLSearchParams(window.location.search);
        const urlCategory = urlParams.get("category");
        if (urlCategory) {
            activeCategory = urlCategory.toLowerCase();
        }

        displayFilters();
        applyFiltersAndSort();
    } catch (error) {
        console.error("Error loading products:", error);
        productContainer.innerHTML = `
            <div class="error-state">
                <h3>Unable to load products</h3>
                <p>Please check your internet connection and try again.</p>
                <button class="shop-btn" onclick="loadProducts()">Retry</button>
            </div>
        `;
    }
}

function formatCategoryLabel(slug) {
    return String(slug || "")
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function displayFilters() {
    if (!filterContainer) return;

    const categories = [
        "all",
        ...new Set(window.allProducts.map(product => product.category).filter(Boolean))
    ];

    filterContainer.innerHTML = categories.map(category => {
        const isActive = String(category).toLowerCase() === activeCategory;
        const label = category === "all" ? "All Products" : formatCategoryLabel(category);
        return `
            <button class="filter-btn ${isActive ? "active" : ""}"
                data-category="${escapeHTML(category)}"
                onclick="selectCategory('${escapeHTML(category)}', this)">
                ${escapeHTML(label)}
            </button>
        `;
    }).join("");
}

function selectCategory(category, button) {
    activeCategory = String(category || "all").toLowerCase();

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });
    if (button) {
        button.classList.add("active");
    }

    applyFiltersAndSort();
}

function applyFiltersAndSort() {
    let filtered = [...window.allProducts];

    if (activeCategory !== "all") {
        const categoryGroups = {
            electronics: ["smartphones", "laptops", "tablets", "mobile-accessories"],
            fashion: ["mens-shirts", "mens-shoes", "womens-dresses", "womens-shoes", "tops"],
            beauty: ["beauty", "fragrances", "skin-care"],
            accessories: ["sunglasses", "womens-bags", "womens-jewellery", "mens-watches", "womens-watches"]
        };

        if (categoryGroups[activeCategory]) {
            filtered = filtered.filter(p => categoryGroups[activeCategory].includes(String(p.category || "").toLowerCase()));
        } else {
            filtered = filtered.filter(p => String(p.category || "").toLowerCase() === activeCategory);
        }
    }

    if (searchQuery.trim() !== "") {
        const term = searchQuery.trim().toLowerCase();
        filtered = filtered.filter(product =>
            String(product.title || "").toLowerCase().includes(term) ||
            String(product.category || "").toLowerCase().includes(term) ||
            (product.brand && String(product.brand).toLowerCase().includes(term))
        );
    }

    if (activeSort === "low-high") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (activeSort === "high-low") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (activeSort === "rating") {
        filtered.sort((a, b) => b.rating - a.rating);
    }

    if (resultsCountEl) {
        resultsCountEl.textContent = `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
    }

    displayProducts(filtered);
}

function displayProducts(products) {
    if (!productContainer) return;

    if (products.length === 0) {
        productContainer.innerHTML = `
            <div class="empty-cart" style="grid-column: 1 / -1;">
                <h3>No matching products found</h3>
                <p>Try adjusting your search keywords or clearing the category filter.</p>
                <button class="shop-btn" onclick="resetShopFilters()">Reset Filters</button>
            </div>
        `;
        return;
    }

    const wishlist = getWishlist();

    productContainer.innerHTML = products.map(product => {
        const isWishlisted = wishlist.some(item => item.id === product.id);
        const title = escapeHTML(product.title);
        const category = escapeHTML(formatCategoryLabel(product.category));
        const directImg = getProductImageUrl(product);
        const fallbackImg = getFallbackProductImage(product);
        const imgSrc = directImg || fallbackImg;

        return `
            <div class="product-card">
                <a href="product.html?id=${product.id}" class="product-card-link">
                    <span class="product-badge">${category}</span>
                    <img src="${escapeHTML(imgSrc)}"
                         alt="${title}"
                         loading="lazy"
                         data-product-id="${Number(product.id)}"
                         onerror="if (this.dataset.fbDone) return; this.dataset.fbDone='1'; this.src='${escapeHTML(fallbackImg)}';">
                    <div class="product-meta">
                        <span class="product-rating">★ ${Number(product.rating).toFixed(1)}</span>
                    </div>
                    <h3>${title}</h3>
                </a>
                <p class="product-price">${formatPKR(Number(product.price))}</p>
                <div class="product-actions">
                    <button class="add-cart-btn" onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>
                    <button class="wishlist-btn ${isWishlisted ? "wishlisted" : ""}"
                        data-wishlist-id="${product.id}"
                        onclick="toggleWishlist(${product.id})">
                        ${isWishlisted ? "♥ Saved" : "♡ Wishlist"}
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

function resetShopFilters() {
    activeCategory = "all";
    searchQuery = "";
    activeSort = "default";
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "default";
    displayFilters();
    applyFiltersAndSort();
}

if (searchInput) {
    searchInput.addEventListener("input", function () {
        searchQuery = this.value;
        applyFiltersAndSort();
    });
}

if (sortSelect) {
    sortSelect.addEventListener("change", function () {
        activeSort = this.value;
        applyFiltersAndSort();
    });
}

document.addEventListener("DOMContentLoaded", loadProducts);