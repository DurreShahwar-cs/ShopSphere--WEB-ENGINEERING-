/**
 * ShopSphere - Light / Dark Theme Toggle (js/theme.js)
 * - Remembers the choice in localStorage
 * - First visit follows the device setting (prefers-color-scheme)
 * - Loaded in <head> so the right theme is applied before the page paints (no flash)
 */

(function () {
    const KEY = "shopSphereTheme";

    function getSavedTheme() {
        try {
            return localStorage.getItem(KEY);
        } catch (e) {
            return null;
        }
    }

    function preferredTheme() {
        const saved = getSavedTheme();
        if (saved === "light" || saved === "dark") return saved;
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        const btn = document.getElementById("theme-toggle");
        if (btn) {
            btn.textContent = theme === "dark" ? "☀️" : "🌙";
            btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
            btn.setAttribute("title", theme === "dark" ? "Light mode" : "Dark mode");
        }
    }

    // 1) Apply immediately (script runs in <head>)
    applyTheme(preferredTheme());

    // 2) Add the toggle button to the navbar once the page is ready
    document.addEventListener("DOMContentLoaded", function () {
        const navbar = document.querySelector(".navbar");
        if (navbar && !document.getElementById("theme-toggle")) {
            const btn = document.createElement("button");
            btn.id = "theme-toggle";
            btn.className = "theme-toggle";
            btn.type = "button";

            // place it just before the mobile menu button so it stays visible on phones
            const menuBtn = document.getElementById("mobile-menu-btn");
            navbar.insertBefore(btn, menuBtn || null);

            btn.addEventListener("click", function () {
                const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
                try { localStorage.setItem(KEY, next); } catch (e) {}
                applyTheme(next);
            });
        }
        applyTheme(document.documentElement.getAttribute("data-theme") || preferredTheme());
    });
})();
