/**
 * ShopSphere - Protected Checkout Controller (js/checkout.js)
 * Enforces buyer verification (Authentic vs. Incognito Mode) before placing an order.
 */

const BLOCKED_PLACEHOLDER_NAMES = /(aliaa|liraza|ali\s*raza|ali@)/i;

document.addEventListener("DOMContentLoaded", () => {
    const checkoutForm = document.getElementById("checkout-form");
    const checkoutSummaryEl = document.getElementById("checkout-total");
    const checkoutWrapper = document.getElementById("checkout-wrapper");

    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    const phoneInput = document.getElementById("customer-phone");
    const cityInput = document.getElementById("customer-city");
    const addressInput = document.getElementById("customer-address");

    // Populate verified buyer details if available
    const activeSession = typeof window.getActiveBuyerSession === "function"
        ? window.getActiveBuyerSession()
        : null;

    if (activeSession) {
        if (nameInput) nameInput.value = activeSession.fullName || "";
        if (emailInput) emailInput.value = activeSession.email || "";
        if (phoneInput) phoneInput.value = activeSession.phone || "";
        if (cityInput) cityInput.value = activeSession.city || "";
        if (addressInput) addressInput.value = activeSession.address || "";

        if (checkoutForm && !document.getElementById("active-mode-indicator")) {
            const badge = document.createElement("div");
            badge.id = "active-mode-indicator";
            badge.className = `mode-pill-badge ${activeSession.mode}`;
            badge.textContent = activeSession.mode === "incognito"
                ? "🕵️ Incognito Checkout Active — History will NOT be saved"
                : "✓ Authentic Checkout Active — Verified Customer";
            checkoutForm.insertBefore(badge, checkoutForm.firstChild);
        }
    } else {
        if (nameInput && BLOCKED_PLACEHOLDER_NAMES.test(nameInput.value)) nameInput.value = "";
        if (emailInput && BLOCKED_PLACEHOLDER_NAMES.test(emailInput.value)) emailInput.value = "";
    }

    const cart = getCart();

    if (cart.length === 0) {
        if (checkoutWrapper) {
            checkoutWrapper.innerHTML = `
                <div class="empty-cart">
                    <h3>Your cart is empty</h3>
                    <p>Add items to your cart before proceeding to checkout.</p>
                    <a href="shop.html" class="shop-btn">Return to Shop</a>
                </div>
            `;
        }
        return;
    }

    const total = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const totalCount = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

    if (checkoutSummaryEl) {
        checkoutSummaryEl.innerHTML = `
            <h3>Order Summary (${totalCount} item${totalCount === 1 ? "" : "s"})</h3>
            <div class="checkout-items-preview">
                ${cart.map(item => `
                    <div class="checkout-preview-row">
                        <span>${escapeHTML(item.title)} × ${item.quantity}</span>
                        <span>${formatPKR((Number(item.price) * Number(item.quantity)))}</span>
                    </div>
                `).join("")}
            </div>
            <hr>
            <div class="checkout-preview-row">
                <span>Subtotal</span>
                <span>${formatPKR(total)}</span>
            </div>
            <div class="checkout-preview-row">
                <span>Shipping</span>
                <span class="free-shipping">Free</span>
            </div>
            <h2 class="checkout-grand-total">Total: ${formatPKR(total)}</h2>
        `;
    }

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const errorBox = document.getElementById("checkout-error");
            const fullName = nameInput ? nameInput.value.trim() : "";
            const email = emailInput ? emailInput.value.trim() : "";
            const phone = phoneInput ? phoneInput.value.trim() : "";
            const city = cityInput ? cityInput.value.trim() : "";
            const address = addressInput ? addressInput.value.trim() : "";

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            let errorMessage = "";

            if (fullName.length < 2) {
                errorMessage = "Please enter your full name.";
            } else if (!emailRegex.test(email)) {
                errorMessage = "Please enter a valid email address (e.g., dure@example.com).";
            } else if (phone.length < 7) {
                errorMessage = "Please enter a valid phone number.";
            } else if (city.length < 2) {
                errorMessage = "Please enter your shipping city.";
            } else if (address.length < 5) {
                errorMessage = "Please enter your complete street delivery address.";
            }

            if (errorMessage) {
                if (errorBox) {
                    errorBox.textContent = errorMessage;
                    errorBox.style.display = "block";
                } else {
                    showToast(errorMessage, "error");
                }
                return;
            }

            if (errorBox) errorBox.style.display = "none";

            const session = typeof window.getActiveBuyerSession === "function"
                ? window.getActiveBuyerSession()
                : null;
            const mode = session ? session.mode : "authentic";

            if (typeof window.saveBuyerSession === "function") {
                window.saveBuyerSession(mode, { fullName, email, phone, city, address });
            }

            const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || "Cash on Delivery ()";

            const Order = {
                orderId: "SS-" + Math.floor(100000 + Math.random() * 900000),
                customerFirstName: fullName.split(" ")[0],
                customerPhone: phone,
                shippingCity: city,
                paymentMethod: paymentMethod,
                privacyMode: mode === "incognito" ? "Incognito (No History Saved)" : "Authentic Mode",
                items: cart.map(item => ({
                    title: item.title,
                    price: Number(item.price),
                    quantity: Number(item.quantity),
                    thumbnail: item.thumbnail
                })),
                total: total,
                date: new Date().toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                })
            };

            if (typeof window.recordOrderByMode === "function") {
                window.recordOrderByMode(Order, mode);
            } else {
                saveLastOrder(Order);
            }

            clearCart();
            window.location.href = mode === "incognito"
                ? `success.html?incognito=1&order=${encodeURIComponent(Order.orderId)}&name=${encodeURIComponent(demoOrder.customerFirstName)}&city=${encodeURIComponent(city)}&total=${encodeURIComponent(total)}`
                : "success.html";
        });
    }
});