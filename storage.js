/**
 * ShopSphere - Storage & Shared Utilities (js/storage.js)
 * Handles LocalStorage persistence for Cart & Wishlist,
 * SessionStorage for temporary order confirmation, and safe DOM helpers.
 */

const STORAGE_KEYS = {
    CART: "shopSphereCart",
    WISHLIST: "shopSphereWishlist",
    LAST_ORDER: "shopSphereLastOrder"
};

// --- Currency (DummyJSON prices are in USD, we show them in PKR) ---
// Change this one number whenever you want to update the exchange rate.
const USD_TO_PKR = 280;

function formatPKR(usdAmount) {
    const pkr = Math.round((Number(usdAmount) || 0) * USD_TO_PKR);
    return "Rs. " + pkr.toLocaleString("en-PK");
}

// --- Cart Storage ---
function getCart() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.CART);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Error reading cart from LocalStorage:", e);
        return [];
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
        updateNavbarBadges();
    } catch (e) {
        console.error("Error saving cart to LocalStorage:", e);
    }
}

function clearCart() {
    try {
        localStorage.removeItem(STORAGE_KEYS.CART);
        updateNavbarBadges();
    } catch (e) {
        console.error("Error clearing cart:", e);
    }
}

// --- Wishlist Storage ---
function getWishlist() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.WISHLIST);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Error reading wishlist from LocalStorage:", e);
        return [];
    }
}

function saveWishlist(wishlist) {
    try {
        localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
        updateNavbarBadges();
    } catch (e) {
        console.error("Error saving wishlist to LocalStorage:", e);
    }
}

// --- Temporary Order Storage (SessionStorage so personal data is not persisted long-term) ---
function saveLastOrder(order) {
    try {
        sessionStorage.setItem(STORAGE_KEYS.LAST_ORDER, JSON.stringify(order));
    } catch (e) {
        console.error("Error saving order:", e);
    }
}

function getLastOrder() {
    try {
        const data = sessionStorage.getItem(STORAGE_KEYS.LAST_ORDER);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error("Error reading order:", e);
        return null;
    }
}

// --- Security / Safe HTML Helper ---
function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// --- Toast Notification UI (Replaces intrusive browser alerts) ---
function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast-message toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("toast-hide");
        setTimeout(() => toast.remove(), 300);
    }, 2600);
}

// --- Navbar Badge Synchronization ---
function updateNavbarBadges() {
    const cart = getCart();
    const wishlist = getWishlist();

    const totalCartItems = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const totalWishlistItems = wishlist.length;

    document.querySelectorAll(".cart-badge").forEach(badge => {
        badge.textContent = totalCartItems;
        badge.style.display = totalCartItems > 0 ? "inline-flex" : "none";
    });

    document.querySelectorAll(".wishlist-badge").forEach(badge => {
        badge.textContent = totalWishlistItems;
        badge.style.display = totalWishlistItems > 0 ? "inline-flex" : "none";
    });
}
