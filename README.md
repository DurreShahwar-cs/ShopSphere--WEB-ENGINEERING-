# ShopSphere — Modern Front-End E-Commerce Web Application

## 1. Project Introduction
**ShopSphere** is a responsive, multi-page front-end e-commerce web application built using semantic HTML5, modular CSS3, and Vanilla JavaScript (ES6+). It integrates with the public DummyJSON REST API to deliver real-time product browsing, combined search and category filtering, dynamic product detail views, persistent shopping cart and wishlist management, and a simulated academic checkout workflow.

## 2. Project Objectives
- Build a clean, multi-page e-commerce user experience without heavy third-party frameworks.
- Demonstrate asynchronous API integration (`fetch` / `async-await`) with loading states and error handling.
- Implement persistent client-side state management using `localStorage` and `sessionStorage`.
- Apply responsive web design principles across desktop, tablet, and mobile viewports.

## 3. Technologies Used
- **HTML5:** Semantic page structure (`header`, `nav`, `main`, `section`, `footer`).
- **CSS3:** Custom properties (CSS variables), Flexbox, CSS Grid, keyframe animations, and media queries.
- **JavaScript (ES6+):** Modular scripts, DOM manipulation, URL query parameter parsing (`URLSearchParams`), form validation, and Web Storage API.
- **Fonts:** Google Fonts (`Space Grotesk` and `DM Sans`).
- **External API:** [DummyJSON Products API](https://dummyjson.com/products).

## 4. Key Features
- **Home Page (`index.html`):** Hero showcase, quick category navigation, dynamically loaded Featured & Top-Rated products, and promotional banner.
- **Product Catalog (`shop.html`):** Live search by title/brand/category, dynamic category filter pills, price & rating sorting working simultaneously, loading spinner, and empty-result recovery.
- **Product Details (`product.html`):** Dynamic loading via `?id=`, multi-image thumbnail switcher, stock availability badge, bounded quantity selector, Cart/Wishlist actions, and Related Products.
- **Shopping Cart (`cart.html`):** Add items from any page, increment/decrement quantities, remove items, live subtotal/grand total calculation, and navbar item count badge.
- **Wishlist (`wishlist.html`):** Save/unsave items from any product card or detail page, view saved items, and move items directly to the cart.
- ** Checkout & Confirmation (`checkout.html` & `success.html`):** Client-side form validation, live order summary, Order ID generation, automatic cart clearing upon order completion, and wishlist preservation.

- **PKR Pricing:** All prices are shown in Pakistani Rupees (Rs.). The API gives USD, so `formatPKR()` in `js/storage.js` converts with `USD_TO_PKR` (default 280). Change that one number to update the rate everywhere.
- **Light / Dark Theme:** Navbar toggle (🌙 / ☀️) powered by `js/theme.js`. The choice is saved in `localStorage` (`shopSphereTheme`) and the first visit follows the device setting. The dark theme uses soft navy tones, not pure black.

## 5. Folder Structure
```text
ShopSphere/
├── index.html
├── shop.html
├── product.html
├── cart.html
├── wishlist.html
├── checkout.html
├── success.html
├── README.md
├── css/
│   ├── style.css
│   └── responsive.css
└── js/
    ├── theme.js
    ├── storage.js
    ├── app.js
    ├── products.js
    ├── product.js
    ├── cart.js
    ├── cart-page.js
    ├── wishlist.js
    ├── checkout.js
    └── success.js
```

## 6. How Storage is Used
- **`localStorage` (`shopSphereCart`, `shopSphereWishlist` & `shopSphereTheme`):** Stores product IDs, titles, prices, thumbnails, and cart quantities so user selections persist across page reloads and browser sessions.
- **`sessionStorage` (`shopSphereLastOrder`):** Temporarily holds non-sensitive demo order summary data (Order ID, items, total, city) to render the receipt on `success.html` without persisting personal form inputs long-term.

## 7. How to Run in VS Code (Live Server)
1. Extract `ShopSphere_Completed.zip` and open the `ShopSphere` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
3. Right-click `index.html` and select **"Open with Live Server"** (or click **Go Live** in the bottom-right status bar).
4. Ensure you have an active internet connection so product data and images load from `dummyjson.com`.

## 8. Limitations & Testing Notes
- **Academic  Scope:** No real payment gateway, user authentication, or backend database is connected; orders are simulated client-side.
- **Static Environment Note:** The codebase was thoroughly audited for DOM selector integrity, script load order, XSS escaping, and responsive breakpoints; verify live API rendering in your browser via VS Code Live Server before submission.
