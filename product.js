/**
 * ShopSphere - Single Product Details Page (js/product.js)
 * Reads ?id= from URL, fetches full product details from DummyJSON API,
 * supports gallery thumbnails, quantity selector, Cart/Wishlist actions, and Related Products.
 */

window.currentSingleProduct = null;

document.addEventListener("DOMContentLoaded", () => {
    const detailsContainer = document.getElementById("product-details-container");
    if (!detailsContainer) return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    if (!productId) {
        detailsContainer.innerHTML = `
            <div class="empty-cart">
                <h3>No product selected</h3>
                <p>Please choose a product from our catalog to view its details.</p>
                <a href="shop.html" class="shop-btn">Back to Shop</a>
            </div>
        `;
        return;
    }

    fetchSingleProduct(productId, detailsContainer);
});

async function fetchSingleProduct(productId, container) {
    container.innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Loading product details...</p>
        </div>
    `;

    try {
        const response = await fetch(`https://dummyjson.com/products/${encodeURIComponent(productId)}`);
        if (!response.ok) {
            throw new Error("Product not found");
        }

        const product = await response.json();
        window.currentSingleProduct = product;
        document.title = `${product.title} | ShopSphere`;

        renderProductDetails(product, container);
        loadRelatedProducts(product.category, product.id);
    } catch (error) {
        console.error("Error loading product details:", error);
        container.innerHTML = `
            <div class="empty-cart">
                <h3>Product Not Found</h3>
                <p>The product you are looking for may be unavailable or does not exist.</p>
                <a href="shop.html" class="shop-btn">← Back to Shop</a>
            </div>
        `;
    }
}

function renderProductDetails(product, container) {
    const wishlist = getWishlist();
    const isWishlisted = wishlist.some(item => item.id === product.id);
    const title = escapeHTML(product.title);
    const description = escapeHTML(product.description);
    const category = escapeHTML(product.category);
    const brand = product.brand ? escapeHTML(product.brand) : "ShopSphere Select";
    const stockCount = Number(product.stock) || 0;
    const availabilityText = stockCount > 0 ? `In Stock (${stockCount} available)` : "Out of Stock";
    const availabilityClass = stockCount > 0 ? "in-stock" : "out-of-stock";

    const images = Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : [product.thumbnail];

    container.innerHTML = `
        <div class="product-detail-card">
            <div class="product-gallery">
                <div class="main-image-box">
                    <img id="main-product-img" src="${escapeHTML(images[0])}" alt="${title}">
                </div>
                ${images.length > 1 ? `
                    <div class="thumbnail-row">
                        ${images.map((img, idx) => `
                            <img src="${escapeHTML(img)}"
                                alt="${title} view ${idx + 1}"
                                class="thumb-img ${idx === 0 ? "active" : ""}"
                                onclick="switchProductImage(this, '${escapeHTML(img)}')">
                        `).join("")}
                    </div>
                ` : ""}
            </div>

            <div class="product-detail-info">
                <div class="detail-badges">
                    <span class="product-badge">${category}</span>
                    <span class="brand-tag">Brand: ${brand}</span>
                </div>

                <h1>${title}</h1>

                <div class="detail-rating-row">
                    <span class="product-rating">★ ${Number(product.rating).toFixed(1)} / 5.0</span>
                    <span class="stock-badge ${availabilityClass}">${availabilityText}</span>
                </div>

                <p class="detail-price">${formatPKR(Number(product.price))}</p>

                <p class="detail-description">${description}</p>

                <div class="detail-quantity-row">
                    <label for="detail-qty">Quantity:</label>
                    <div class="quantity-controls">
                        <button type="button" onclick="adjustDetailQty(-1)" aria-label="Decrease quantity">−</button>
                        <input type="number" id="detail-qty" value="1" min="1" max="${Math.max(stockCount, 1)}">
                        <button type="button" onclick="adjustDetailQty(1)" aria-label="Increase quantity">+</button>
                    </div>
                </div>

                <div class="detail-action-buttons">
                    <button class="shop-btn" onclick="handleDetailAddToCart(${product.id})" ${stockCount === 0 ? "disabled" : ""}>
                        Add to Cart
                    </button>
                    <button class="secondary-btn" onclick="buyNowProtected(${product.id}, Number(document.getElementById('detail-qty')?.value || 1))" ${stockCount === 0 ? "disabled" : ""}>
                        Buy Now →
                    </button>
                    <button class="wishlist-btn detail-wish-btn ${isWishlisted ? "wishlisted" : ""}"
                        data-wishlist-id="${product.id}"
                        onclick="toggleWishlist(${product.id})">
                        ${isWishlisted ? "♥ Saved in Wishlist" : "♡ Add to Wishlist"}
                    </button>
                </div>
            </div>
        </div>
    `;
}

function switchProductImage(thumbEl, imgSrc) {
    const mainImg = document.getElementById("main-product-img");
    if (mainImg) {
        mainImg.src = imgSrc;
    }
    document.querySelectorAll(".thumb-img").forEach(el => el.classList.remove("active"));
    thumbEl.classList.add("active");
}

function adjustDetailQty(delta) {
    const qtyInput = document.getElementById("detail-qty");
    if (!qtyInput) return;

    const max = parseInt(qtyInput.max, 10) || 99;
    let current = parseInt(qtyInput.value, 10) || 1;
    current += delta;

    if (current < 1) current = 1;
    if (current > max) current = max;
    qtyInput.value = current;
}

function handleDetailAddToCart(productId) {
    const qtyInput = document.getElementById("detail-qty");
    let qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;
    if (isNaN(qty) || qty < 1) {
        qty = 1;
        if (qtyInput) qtyInput.value = 1;
    }
    addToCart(productId, qty);
}

async function loadRelatedProducts(category, excludeId) {
    const relatedContainer = document.getElementById("related-products");
    if (!relatedContainer) return;

    try {
        const res = await fetch(`https://dummyjson.com/products/category/${encodeURIComponent(category)}`);
        if (!res.ok) return;

        const data = await res.json();
        const related = (data.products || [])
            .filter(p => p.id !== excludeId)
            .slice(0, 4);

        window.allProducts = related;

        if (related.length === 0) {
            relatedContainer.innerHTML = "<p class='loading-text'>No related products available.</p>";
            return;
        }

        const wishlist = getWishlist();
        relatedContainer.innerHTML = related.map(product => {
            const isWishlisted = wishlist.some(item => item.id === product.id);
            const title = escapeHTML(product.title);
            return `
                <div class="product-card">
                    <a href="product.html?id=${product.id}" class="product-card-link">
                        <span class="product-badge">${escapeHTML(product.category)}</span>
                        <img src="${escapeHTML(product.thumbnail)}" alt="${title}" loading="lazy">
                        <div class="product-meta">
                            <span class="product-rating">★ ${Number(product.rating).toFixed(1)}</span>
                        </div>
                        <h3>${title}</h3>
                    </a>
                    <p class="product-price">${formatPKR(Number(product.price))}</p>
                    <div class="product-actions">
                        <button class="add-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
                        <button class="wishlist-btn ${isWishlisted ? "wishlisted" : ""}"
                            data-wishlist-id="${product.id}"
                            onclick="toggleWishlist(${product.id})">
                            ${isWishlisted ? "♥ Saved" : "♡ Wishlist"}
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    } catch (err) {
        console.error("Failed to load related products:", err);
    }
}