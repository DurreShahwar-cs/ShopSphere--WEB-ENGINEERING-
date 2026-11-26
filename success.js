/**
 * ShopSphere - Order Confirmation Page Controller (js/success.js)
 * Displays the  order ID, purchased items summary, and total amount.
 * Keeps wishlist intact while ensuring cart is cleared.
 */

document.addEventListener("DOMContentLoaded", () => {
    const receiptContainer = document.getElementById("order-receipt");
    if (!receiptContainer) return;

    const order = getLastOrder();

    if (!order) {
        receiptContainer.innerHTML = `
            <div class="empty-cart">
                <div class="success-icon">✓</div>
                <h1>Order Confirmed!</h1>
                <p>Thank you for shopping with ShopSphere.</p>
                <p>No active order session was found, or you navigated directly to this page.</p>
                <a href="shop.html" class="shop-btn">Continue Shopping</a>
            </div>
        `;
        return;
    }

    receiptContainer.innerHTML = `
        <div class="success-card">
            <div class="success-icon">✓</div>
            <p class="tagline">ORDER CONFIRMED</p>
            <h1>Thank You, ${escapeHTML(order.customerFirstName)}!</h1>
            <p class="success-subtitle">
                Your  order has been placed successfully. Your shopping cart has been cleared, while your saved wishlist items remain intact.
            </p>

            <div class="order-meta-grid">
                <div>
                    <span>Order ID</span>
                    <strong>${escapeHTML(order.orderId)}</strong>
                </div>
                <div>
                    <span>Order Date</span>
                    <strong>${escapeHTML(order.date)}</strong>
                </div>
                <div>
                    <span>Destination</span>
                    <strong>${escapeHTML(order.shippingCity)}</strong>
                </div>
                <div>
                    <span>Payment Mode</span>
                    <strong>${escapeHTML(order.paymentMethod)}</strong>
                </div>
            </div>

            <div class="receipt-items">
                <h3>Purchased Items Summary</h3>
                ${order.items.map(item => `
                    <div class="receipt-item-row">
                        <div class="receipt-item-info">
                            <img src="${escapeHTML(item.thumbnail)}" alt="${escapeHTML(item.title)}">
                            <div>
                                <strong>${escapeHTML(item.title)}</strong>
                                <p>Qty: ${item.quantity} × ${formatPKR(Number(item.price))}</p>
                            </div>
                        </div>
                        <span class="receipt-item-total">${formatPKR((Number(item.price) * Number(item.quantity)))}</span>
                    </div>
                `).join("")}
            </div>

            <div class="receipt-total-row">
                <span>Total Paid ()</span>
                <strong>${formatPKR(Number(order.total))}</strong>
            </div>

            <div class="success-actions">
                <a href="shop.html" class="shop-btn">Continue Shopping</a>
                <a href="wishlist.html" class="secondary-btn">View Wishlist</a>
            </div>
        </div>
    `;
});
