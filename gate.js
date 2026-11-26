/**
 * ShopSphere - Protected Buy & Checkout Gate (js/gate.js)
 * Allows open display/browsing across all pages, but blocks direct buying/checkout
 * until the customer provides details in either:
 *   1) Authentic Mode (standard session + saved order history)
 *   2) Incognito Mode (verified details required to buy, zero history saved)
 */

(function () {
    const AUTH_SESSION_KEY = "shopSphereAuthCustomer";
    const ORDER_HISTORY_KEY = "shopSphereOrderHistory";
    const DARK_MODE_KEY = "shopSphereDarkMode";

    // Ephemeral memory-only store for Incognito Mode (never written to Web Storage)
    window.__ssIncognitoCustomer = window.__ssIncognitoCustomer || null;
    window.__ssIncognitoLastOrder = window.__ssIncognitoLastOrder || null;

    let selectedMode = "authentic";
    let pendingAction = null;

    window.getActiveBuyerSession = function () {
        if (window.__ssIncognitoCustomer) {
            return { mode: "incognito", ...window.__ssIncognitoCustomer };
        }
        try {
            const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.fullName && parsed.phone) {
                    return { mode: "authentic", ...parsed };
                }
            }
        } catch (_) {}
        return null;
    };

    window.saveBuyerSession = function (mode, details) {
        if (mode === "incognito") {
            try { sessionStorage.removeItem(AUTH_SESSION_KEY); } catch (_) {}
            window.__ssIncognitoCustomer = { ...details };
        } else {
            window.__ssIncognitoCustomer = null;
            try {
                sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(details));
            } catch (_) {}
        }
        renderSessionPill();
    };

    window.clearBuyerSession = function () {
        window.__ssIncognitoCustomer = null;
        window.__ssIncognitoLastOrder = null;
        try { sessionStorage.removeItem(AUTH_SESSION_KEY); } catch (_) {}
        renderSessionPill();
        if (typeof showToast === "function") {
            showToast("Buyer session cleared.", "info");
        }
    };

    window.recordOrderByMode = function (order, mode) {
        if (mode === "incognito") {
            // Incognito mode: keep only in RAM for immediate receipt view, never persist history
            window.__ssIncognitoLastOrder = order;
            try { sessionStorage.removeItem("shopSphereLastOrder"); } catch (_) {}
            return;
        }

        // Authentic mode: save receipt & append to order history
        if (typeof saveLastOrder === "function") {
            saveLastOrder(order);
        }
        try {
            const existing = JSON.parse(localStorage.getItem(ORDER_HISTORY_KEY) || "[]");
            existing.unshift(order);
            localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(existing.slice(0, 20)));
        } catch (_) {}
    };

    window.showOrderHistoryModal = function () {
        const session = window.getActiveBuyerSession();
        if (!session || session.mode === "incognito") {
            if (typeof showToast === "function") {
                showToast("Order history is only available in Authentic Mode.", "info");
            }
            return;
        }

        let history = [];
        try {
            history = JSON.parse(localStorage.getItem(ORDER_HISTORY_KEY) || "[]");
        } catch (_) {}

        const existing = document.getElementById("ss-history-modal");
        if (existing) existing.remove();

        const safeName = typeof escapeHTML === "function" ? escapeHTML(session.fullName) : session.fullName;

        const modal = document.createElement("div");
        modal.id = "ss-history-modal";
        modal.className = "ss-gate-backdrop is-open";
        modal.innerHTML = `
            <div class="ss-gate-modal" role="dialog" aria-modal="true" aria-labelledby="ss-history-title" style="max-width: 520px;">
                <div class="ss-gate-header">
                    <h3 id="ss-history-title">Order History (${safeName})</h3>
                    <button type="button" class="ss-gate-close" id="ss-history-close" aria-label="Close">✕</button>
                </div>
                <p class="ss-gate-sub">Saved orders from Authentic Mode sessions:</p>
                <div style="max-height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;">
                    ${history.length === 0
                        ? `<p style="padding: 16px; text-align: center; color: #5c6b73;">No saved orders yet. Place an order in Authentic Mode to see it here.</p>`
                        : history.map(ord => {
                            const ordId = typeof escapeHTML === "function" ? escapeHTML(ord.orderId) : ord.orderId;
                            const ordDate = typeof escapeHTML === "function" ? escapeHTML(ord.date || "") : (ord.date || "");
                            const ordCity = typeof escapeHTML === "function" ? escapeHTML(ord.shippingCity || "") : (ord.shippingCity || "");
                            const ordTotal = typeof formatPKR === "function" ? formatPKR(Number(ord.total || 0)) : (ord.total || 0);
                            const itemCount = Array.isArray(ord.items) ? ord.items.length : 0;
                            return `
                                <div style="border: 1px solid #f1dce6; border-radius: 12px; padding: 12px; background: #fdf8fa;">
                                    <div style="display: flex; justify-content: space-between; font-weight: 700;">
                                        <span>${ordId}</span>
                                        <span style="color: #0f766e;">${ordTotal}</span>
                                    </div>
                                    <div style="font-size: 12px; color: #5c6b73; margin-top: 4px;">
                                        ${ordDate} • ${ordCity} • ${itemCount} item(s)
                                    </div>
                                </div>
                            `;
                        }).join("")}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const closeHistory = () => modal.remove();
        document.getElementById("ss-history-close").addEventListener("click", closeHistory);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeHistory();
        });
    };

    function ensureGateModal() {
        if (document.getElementById("ss-buy-gate")) return;

        const backdrop = document.createElement("div");
        backdrop.id = "ss-buy-gate";
        backdrop.className = "ss-gate-backdrop";
        backdrop.innerHTML = `
            <div class="ss-gate-modal" role="dialog" aria-modal="true" aria-labelledby="ss-gate-title">
                <div class="ss-gate-header">
                    <h3 id="ss-gate-title">Buyer Verification Required</h3>
                    <button type="button" class="ss-gate-close" id="ss-gate-close" aria-label="Close">✕</button>
                </div>
                <p class="ss-gate-sub">
                    Browsing is open to everyone. For your safety, please provide your details before purchasing.
                </p>

                <div class="ss-mode-tabs">
                    <button type="button" class="ss-mode-tab active-authentic" id="ss-tab-authentic">
                        <strong>Authentic Mode</strong>
                        <span>Verified login & saved order history</span>
                    </button>
                    <button type="button" class="ss-mode-tab" id="ss-tab-incognito">
                        <strong>Incognito Mode</strong>
                        <span>Private buy — no history saved</span>
                    </button>
                </div>

                <div class="ss-mode-banner" id="ss-mode-banner">
                    <strong>Authentic Mode:</strong> Your details verify your purchase and save your order receipt.
                </div>

                <div class="ss-gate-error" id="ss-gate-error"></div>

                <form id="ss-gate-form" novalidate>
                    <div class="ss-gate-field">
                        <label for="ss-gate-name">Full Name *</label>
                        <input type="text" id="ss-gate-name" placeholder="e.g., Dure" required>
                    </div>
                    <div class="ss-gate-field">
                        <label for="ss-gate-email">Email Address *</label>
                        <input type="email" id="ss-gate-email" placeholder="e.g., dure@example.com" required>
                    </div>
                    <div class="ss-gate-field">
                        <label for="ss-gate-phone">Contact Number *</label>
                        <input type="tel" id="ss-gate-phone" placeholder="e.g., 0300-1234567" required>
                    </div>
                    <div class="ss-gate-field">
                        <label for="ss-gate-city">City *</label>
                        <input type="text" id="ss-gate-city" placeholder="e.g., Karachi" required>
                    </div>
                    <div class="ss-gate-field">
                        <label for="ss-gate-address">Delivery Address *</label>
                        <input type="text" id="ss-gate-address" placeholder="House/Street/Area" required>
                    </div>

                    <div class="ss-gate-actions">
                        <button type="button" class="secondary-btn" id="ss-gate-cancel">Cancel</button>
                        <button type="submit" class="shop-btn" id="ss-gate-submit">Verify & Continue →</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(backdrop);

        const tabAuth = document.getElementById("ss-tab-authentic");
        const tabIncog = document.getElementById("ss-tab-incognito");
        const banner = document.getElementById("ss-mode-banner");

        function switchMode(mode) {
            selectedMode = mode;
            tabAuth.classList.toggle("active-authentic", mode === "authentic");
            tabIncog.classList.toggle("active-incognito", mode === "incognito");

            if (mode === "incognito") {
                banner.innerHTML = "<strong>Incognito Mode:</strong> Details are required for safe order delivery, but <strong>zero order or personal history will be saved</strong>.";
            } else {
                banner.innerHTML = "<strong>Authentic Mode:</strong> Your details verify your purchase and save your order history.";
            }
        }

        tabAuth.addEventListener("click", () => switchMode("authentic"));
        tabIncog.addEventListener("click", () => switchMode("incognito"));

        const closeModal = () => {
            backdrop.classList.remove("is-open");
            pendingAction = null;
        };

        document.getElementById("ss-gate-close").addEventListener("click", closeModal);
        document.getElementById("ss-gate-cancel").addEventListener("click", closeModal);
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeModal();
        });

        document.getElementById("ss-gate-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const errEl = document.getElementById("ss-gate-error");
            const fullName = document.getElementById("ss-gate-name").value.trim();
            const email = document.getElementById("ss-gate-email").value.trim();
            const phone = document.getElementById("ss-gate-phone").value.trim();
            const city = document.getElementById("ss-gate-city").value.trim();
            const address = document.getElementById("ss-gate-address").value.trim();

            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            if (fullName.length < 2) {
                errEl.textContent = "Please enter your full name.";
                errEl.style.display = "block";
                return;
            }
            if (!emailOk) {
                errEl.textContent = "Please enter a valid email address.";
                errEl.style.display = "block";
                return;
            }
            if (phone.length < 7) {
                errEl.textContent = "Please enter a valid contact number.";
                errEl.style.display = "block";
                return;
            }
            if (city.length < 2 || address.length < 5) {
                errEl.textContent = "Please enter your city and complete delivery address.";
                errEl.style.display = "block";
                return;
            }

            errEl.style.display = "none";
            const details = { fullName, email, phone, city, address };
            window.saveBuyerSession(selectedMode, details);

            const cb = pendingAction;
            backdrop.classList.remove("is-open");
            pendingAction = null;

            if (typeof showToast === "function") {
                showToast(
                    selectedMode === "incognito"
                        ? "Verified in Incognito Mode (No history will be saved)."
                        : `Verified as ${fullName} (Authentic Mode).`
                );
            }
            if (typeof cb === "function") cb(details, selectedMode);
        });
    }

    window.requireBuyerVerification = function (onVerified) {
        const existing = window.getActiveBuyerSession();
        if (existing) {
            if (typeof onVerified === "function") onVerified(existing, existing.mode);
            return;
        }
        ensureGateModal();
        pendingAction = onVerified;
        const backdrop = document.getElementById("ss-buy-gate");
        if (backdrop) backdrop.classList.add("is-open");
    };

    window.buyNowProtected = function (productId, qty = 1) {
        window.requireBuyerVerification(async () => {
            if (typeof addToCart === "function") {
                await addToCart(productId, qty);
            }
            window.location.href = "checkout.html";
        });
    };

    function renderDarkModeToggle() {
        const nav = document.getElementById("main-nav");
        if (!nav) return;

        let btn = document.getElementById("nav-dark-toggle");

        const applyState = (isDark) => {
            document.body.classList.toggle("dark-mode", isDark);
            if (btn) {
                btn.textContent = isDark ? "☀️" : "🌙";
                btn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
                btn.title = isDark ? "Light Mode" : "Dark Mode";
            }
        };

        if (!btn) {
            btn = document.createElement("button");
            btn.id = "nav-dark-toggle";
            btn.type = "button";
            btn.className = "nav-dark-toggle";
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                const nextDark = !document.body.classList.contains("dark-mode");
                try {
                    localStorage.setItem(DARK_MODE_KEY, nextDark ? "1" : "0");
                } catch (_) {}
                applyState(nextDark);
            });
            nav.appendChild(btn);
        }

        // Remove any other separate dark/light/theme buttons so only ONE toggle stays
        document.querySelectorAll("button, a").forEach((el) => {
            if (el === btn || el.id === "nav-star-btn" || el.id === "nav-session-pill" || el.id === "nav-history-btn") {
                return;
            }
            const txt = el.textContent.trim();
            const isThemeEl =
                txt === "🌙" ||
                txt === "☀️" ||
                txt === "☀" ||
                el.id === "theme-toggle" ||
                el.id === "dark-toggle" ||
                el.id === "light-toggle" ||
                el.classList.contains("theme-toggle") ||
                el.classList.contains("theme-toggle-btn") ||
                el.classList.contains("dark-mode-toggle") ||
                el.hasAttribute("data-theme-toggle");

            if (isThemeEl) {
                el.remove();
            }
        });

        let savedDark = false;
        try {
            savedDark = localStorage.getItem(DARK_MODE_KEY) === "1";
        } catch (_) {}
        applyState(savedDark);
    }

    function renderSessionPill() {
        const nav = document.getElementById("main-nav");
        if (!nav) return;

        let historyBtn = document.getElementById("nav-history-btn");
        let pill = document.getElementById("nav-session-pill");
        if (!pill) {
            pill = document.createElement("button");
            pill.id = "nav-session-pill";
            pill.type = "button";
            pill.className = "nav-session-pill";
            nav.appendChild(pill);
        }

        const session = window.getActiveBuyerSession();
        if (session && session.mode === "authentic") {
            if (!historyBtn) {
                historyBtn = document.createElement("button");
                historyBtn.id = "nav-history-btn";
                historyBtn.type = "button";
                historyBtn.className = "nav-session-pill";
                historyBtn.textContent = "📜 Orders";
                historyBtn.onclick = () => window.showOrderHistoryModal();
                nav.insertBefore(historyBtn, pill);
            }
        } else if (historyBtn) {
            historyBtn.remove();
        }

        if (session) {
            const isIncog = session.mode === "incognito";
            pill.classList.toggle("is-incognito", isIncog);
            pill.textContent = isIncog
                ? `🕵️ Incognito: ${session.fullName.split(" ")[0]} (Exit)`
                : `✓ ${session.fullName.split(" ")[0]} (Logout)`;
            pill.onclick = () => window.clearBuyerSession();
        } else {
            pill.classList.remove("is-incognito");
            pill.textContent = "🔒 Verify / Login";
            pill.onclick = () => window.requireBuyerVerification();
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        ensureGateModal();
        renderSessionPill();
        renderDarkModeToggle();
        setTimeout(renderDarkModeToggle, 100);

        // Intercept any direct click on Checkout links/buttons across Cart & Navbar
        document.addEventListener("click", (e) => {
            const checkoutLink = e.target.closest('a[href="checkout.html"], a[href$="/checkout.html"]');
            if (checkoutLink) {
                e.preventDefault();
                window.requireBuyerVerification(() => {
                    window.location.href = "checkout.html";
                });
            }
        });

        // If user opens checkout.html directly without verifying first, show the gate immediately
        if (/checkout\.html/i.test(window.location.pathname) && !window.getActiveBuyerSession()) {
            window.requireBuyerVerification(() => {
                window.location.reload();
            });
        }
    });
})();