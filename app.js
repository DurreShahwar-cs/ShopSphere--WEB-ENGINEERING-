/**
 * ShopSphere - Global App & Home Page Controller (js/app.js)
 * Initializes shared navigation, mobile menu, badge counters,
 * and dynamic Home Page featured/best-selling sections.
 */

let homeProductsCache = [];

document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    updateNavbarBadges();

    // Sync badges if LocalStorage changes in another tab
    window.addEventListener("storage", () => {
        updateNavbarBadges();
    });

    // If on Home Page, load Featured & Popular Products
    const featuredContainer = document.getElementById("product-container");
    const popularContainer = document.getElementById("popular-container");

    if (featuredContainer || popularContainer) {
        loadHomeProducts(featuredContainer, popularContainer);
    }
});

function initMobileNav() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("main-nav");

    if (menuBtn && navMenu) {
        menuBtn.addEventListener("click", () => {
            navMenu.classList.toggle("open");
            const isExpanded = navMenu.classList.contains("open");
            menuBtn.setAttribute("aria-expanded", isExpanded);
            menuBtn.textContent = isExpanded ? "✕" : "☰";
        });
    }
}

function resolveHomeProductImage(product) {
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

async function loadHomeProducts(featuredContainer, popularContainer) {
    try {
        const response = await fetch("https://dummyjson.com/products?limit=20");
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        homeProductsCache = (data.products || []).map(p => ({
            ...p,
            thumbnail: resolveHomeProductImage(p)
        }));

        // Ensure global products reference is available for cart.js / wishlist.js
        window.allProducts = homeProductsCache;

        if (featuredContainer) {
            const featured = homeProductsCache.slice(0, 4);
            featuredContainer.innerHTML = featured.map(renderHomeProductCard).join("");
        }

        if (popularContainer) {
            const popular = [...homeProductsCache]
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 4);
            popularContainer.innerHTML = popular.map(renderHomeProductCard).join("");
        }
    } catch (error) {
        console.error("Failed to fetch home products:", error);
        const errorHTML = `
            <div class="error-state">
                <p>Unable to load products right now. Please check your internet connection.</p>
                <button class="shop-btn" onclick="location.reload()">Retry</button>
            </div>
        `;
        if (featuredContainer) featuredContainer.innerHTML = errorHTML;
        if (popularContainer) popularContainer.innerHTML = "";
    }
}

function renderHomeProductCard(product) {
    const wishlist = getWishlist();
    const isWishlisted = wishlist.some(item => item.id === product.id);
    const title = escapeHTML(product.title);
    const category = escapeHTML(product.category);
    const imgSrc = escapeHTML(resolveHomeProductImage(product));

    return `
        <div class="product-card">
            <a href="product.html?id=${product.id}" class="product-card-link">
                <span class="product-badge">${category}</span>
                <img src="${imgSrc}"
                     alt="${title}"
                     loading="lazy"
                     data-product-id="${Number(product.id)}"
                     onerror="if (this.dataset.fbDone) return; this.dataset.fbDone='1'; this.style.display='none';">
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
}