/**
 * ShopSphere - Wishlist Logic & Wishlist Page (js/wishlist.js)
 * Handles toggling wishlist items, displaying saved items, moving to cart, and removing.
 */

async function toggleWishlist(productId) {
    let wishlist = getWishlist();
    const exists = wishlist.some(item => item.id === productId);

    if (exists) {
        wishlist = wishlist.filter(item => item.id !== productId);
        saveWishlist(wishlist);
        syncWishlistButtons(productId, false);
        showToast("Removed from wishlist.", "info");
        if (document.getElementById("wishlist-container")) {
            displayWishlist();
        }
        return;
    }

    let product = null;
    if (Array.isArray(window.allProducts)) {
        product = window.allProducts.find(p => p.id === productId);
    }
    if (!product && window.currentSingleProduct && window.currentSingleProduct.id === productId) {
        product = window.currentSingleProduct;
    }

    if (!product) {
        try {
            const res = await fetch(`https://dummyjson.com/products/${productId}`);
            if (res.ok) {
                product = await res.json();
            }
        } catch (err) {
            console.error("Error fetching product for wishlist:", err);
        }
    }

    if (!product) {
        showToast("Unable to add item to wishlist.", "error");
        return;
    }

    wishlist.push({
        id: product.id,
        title: product.title,
        price: Number(product.price),
        thumbnail: product.thumbnail,
        category: product.category || "General",
        rating: product.rating || 4.5
    });

    saveWishlist(wishlist);
    syncWishlistButtons(productId, true);
    showToast(`Saved "${product.title}" to wishlist!`);
}

function syncWishlistButtons(productId, isWishlisted) {
    document.querySelectorAll(`[data-wishlist-id="${productId}"]`).forEach(btn => {
        if (isWishlisted) {
            btn.classList.add("wishlisted");
            btn.textContent = "♥ Saved";
        } else {
            btn.classList.remove("wishlisted");
            btn.textContent = "♡ Wishlist";
        }
    });
}

function displayWishlist() {
    const container = document.getElementById("wishlist-container");
    if (!container) return;

    const wishlist = getWishlist();

    if (wishlist.length === 0) {
        container.className = "";
        container.innerHTML = `
            <div class="empty-cart">
                <div class="empty-icon">♡</div>
                <h3>Your wishlist is empty</h3>
                <p>Save items you love while browsing and come back to them anytime.</p>
                <a href="shop.html" class="shop-btn">Explore Products</a>
            </div>
        `;
        return;
    }

    container.className = "product-container";
    container.innerHTML = wishlist.map(item => {
        const title = escapeHTML(item.title);
        const category = escapeHTML(item.category || "Featured");
        return `
            <div class="product-card">
                <a href="product.html?id=${item.id}" class="product-card-link">
                    <span class="product-badge">${category}</span>
                    <img src="${escapeHTML(item.thumbnail)}" alt="${title}" loading="lazy">
                    <div class="product-meta">
                        <span class="product-rating">★ ${Number(item.rating || 4.5).toFixed(1)}</span>
                    </div>
                    <h3>${title}</h3>
                </a>
                <p class="product-price">${formatPKR(Number(item.price))}</p>
                <div class="product-actions">
                    <button class="add-cart-btn" onclick="moveWishlistItemToCart(${item.id})">
                        Move to Cart
                    </button>
                    <button class="remove-btn full-width-btn" onclick="removeFromWishlist(${item.id})">
                        Remove
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

async function moveWishlistItemToCart(productId) {
    await addToCart(productId, 1);
    removeFromWishlist(productId, false);
}

function removeFromWishlist(productId, notify = true) {
    const wishlist = getWishlist().filter(item => item.id !== productId);
    saveWishlist(wishlist);
    displayWishlist();
    if (notify) {
        showToast("Item removed from wishlist.", "info");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("wishlist-container")) {
        displayWishlist();
    }
});
