/**
 * ShopSphere - Shopping Cart Page Controller (js/cart-page.js)
 * Renders cart items, handles quantity increments/decrements, item removal,
 * and computes subtotal & total amounts.
 */

const cartContainer = document.getElementById("cart-container");

function displayCart() {
    if (!cartContainer) return;

    const cart = getCart();

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-icon">🛒</div>
                <h3>Your cart is empty!</h3>
                <p>Explore our products and add something you love.</p>
                <a href="shop.html" class="shop-btn">Continue Shopping</a>
            </div>
        `;
        return;
    }

    let total = 0;
    let totalItems = 0;

    const itemsHTML = cart.map(item => {
        const price = Number(item.price) || 0;
        const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
        const subtotal = price * qty;
        total += subtotal;
        totalItems += qty;

        const title = escapeHTML(item.title);

        return `
            <div class="cart-item">
                <a href="product.html?id=${item.id}">
                    <img src="${escapeHTML(item.thumbnail)}" alt="${title}">
                </a>

                <div class="cart-details">
                    <a href="product.html?id=${item.id}">
                        <h3>${title}</h3>
                    </a>
                    <p class="product-price">${formatPKR(price)} each</p>

                    <div class="quantity-controls">
                        <button type="button" onclick="changeQuantity(${item.id}, -1)" aria-label="Decrease quantity">−</button>
                        <span>${qty}</span>
                        <button type="button" onclick="changeQuantity(${item.id}, 1)" aria-label="Increase quantity">+</button>
                    </div>

                    <p class="item-subtotal">Item Subtotal: <strong>${formatPKR(subtotal)}</strong></p>
                </div>

                <div class="cart-item-actions">
                    <button type="button" class="remove-btn" onclick="removeFromCart(${item.id})">
                        Remove
                    </button>
                </div>
            </div>
        `;
    }).join("");

    cartContainer.innerHTML = `
        <div class="cart-items-list">
            ${itemsHTML}
        </div>

        <div class="cart-summary">
            <div class="summary-row">
                <span>Total Items:</span>
                <strong>${totalItems}</strong>
            </div>
            <div class="summary-row">
                <span>Shipping:</span>
                <strong class="free-shipping">FREE ()</strong>
            </div>
            <hr>
            <h2>Grand Total: ${formatPKR(total)}</h2>
            <div class="cart-summary-buttons">
                <a href="shop.html" class="secondary-btn">← Continue Shopping</a>
                <a href="checkout.html" class="shop-btn">Proceed to Checkout →</a>
            </div>
        </div>
    `;
}

function changeQuantity(productId, amount) {
    let cart = getCart();
    const product = cart.find(item => item.id === productId);
    if (!product) return;

    const newQty = (parseInt(product.quantity, 10) || 1) + amount;

    if (newQty <= 0) {
        cart = cart.filter(item => item.id !== productId);
        showToast("Item removed from cart.", "info");
    } else {
        product.quantity = newQty;
    }

    saveCart(cart);
    displayCart();
}

function removeFromCart(productId) {
    const cart = getCart().filter(item => item.id !== productId);
    saveCart(cart);
    displayCart();
    showToast("Item removed from cart.", "info");
}

document.addEventListener("DOMContentLoaded", displayCart);
