/*
 * ShopSphere - Exact Title + Description Matched Product Photos (js/product-images.js)
 */

(function () {
    const EXACT_MATCHES = [
        // Beauty
        { keys: ["mascara", "lash"], url: "https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=600&q=80", cat: "beauty" },
        { keys: ["eyeshadow", "eye shadow", "palette"], url: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=80", cat: "beauty" },
        { keys: ["lipstick", "lip gloss", "lip tint", "lip"], url: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80", cat: "beauty" },
        { keys: ["nail polish", "nail lacquer", "manicure", "nail"], url: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80", cat: "beauty" },
        { keys: ["powder", "foundation", "blush", "makeup", "cosmetic"], url: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80", cat: "beauty" },

        // Fragrances
        { keys: ["perfume", "eau de parfum", "eau de toilette", "cologne", "scent", "fragrance"], url: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80", cat: "fragrances" },
        { keys: ["body spray", "mist", "oud", "aroma"], url: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80", cat: "fragrances" },

        // Lamps & Home Decoration (checked before generic furniture/chair!)
        { keys: ["table lamp", "desk lamp", "bedside lamp"], url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80", cat: "home decoration" },
        { keys: ["floor lamp", "lamp", "lantern", "light"], url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80", cat: "home decoration" },
        { keys: ["vase", "flower pot", "planter"], url: "https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&w=600&q=80", cat: "home decoration" },
        { keys: ["plant", "succulent", "indoor plant", "foliage"], url: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80", cat: "home decoration" },
        { keys: ["mirror", "wall mirror"], url: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&q=80", cat: "home decoration" },
        { keys: ["decor", "decoration", "wall art", "frame", "candle"], url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80", cat: "home decoration" },

        // Furniture
        { keys: ["sofa", "sectional", "loveseat"], url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80", cat: "furniture" },
        { keys: ["couch", "recliner"], url: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=600&q=80", cat: "furniture" },
        { keys: ["armchair", "office chair", "dining chair", "chair", "stool"], url: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=600&q=80", cat: "furniture" },
        { keys: ["coffee table", "dining table", "side table", "table"], url: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80", cat: "furniture" },
        { keys: ["desk", "workstation"], url: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=600&q=80", cat: "furniture" },
        { keys: ["bed", "mattress"], url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80", cat: "furniture" },
        { keys: ["cabinet", "wardrobe", "shelf", "bookshelf", "furniture"], url: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80", cat: "furniture" },

        // Kitchen Accessories
        { keys: ["mug", "coffee mug", "cup", "tumbler"], url: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80", cat: "kitchen accessories" },
        { keys: ["frying pan", "skillet", "pan"], url: "https://images.unsplash.com/photo-1584990347449-a8a4ef193845?auto=format&fit=crop&w=600&q=80", cat: "kitchen accessories" },
        { keys: ["pot", "cookware", "kettle", "saucepan"], url: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80", cat: "kitchen accessories" },
        { keys: ["knife", "knives", "chopper", "blade"], url: "https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=600&q=80", cat: "kitchen accessories" },
        { keys: ["blender", "mixer", "juicer", "kitchen"], url: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=600&q=80", cat: "kitchen accessories" },

        // Laptops
        { keys: ["macbook", "apple laptop"], url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80", cat: "laptops" },
        { keys: ["laptop", "notebook", "ultrabook", "thinkpad", "chromebook"], url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80", cat: "laptops" },

        // Mens Shirts
        { keys: ["t-shirt", "tshirt", "tee", "polo"], url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80", cat: "mens shirts" },
        { keys: ["shirt", "dress shirt", "flannel", "henley"], url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80", cat: "mens shirts" },

        // Mens Shoes
        { keys: ["sneaker", "sneakers", "running shoe", "trainer"], url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80", cat: "mens shoes" },
        { keys: ["shoe", "shoes", "loafer", "boot", "footwear"], url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80", cat: "mens shoes" },

        // Mens Watches
        { keys: ["watch", "watches", "chronograph", "wristwatch", "timepiece", "smartwatch"], url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80", cat: "mens watches" },

        // Mobile Accessories
        { keys: ["iphone", "smartphone", "mobile phone", "phone"], url: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=600&q=80", cat: "mobile accessories" },
        { keys: ["headphone", "headphones", "over-ear"], url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80", cat: "mobile accessories" },
        { keys: ["earbud", "earbuds", "airpods", "wireless"], url: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=600&q=80", cat: "mobile accessories" },
        { keys: ["charger", "adapter", "cable", "powerbank", "case", "cover"], url: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80", cat: "mobile accessories" },

        // Groceries
        { keys: ["apple", "apples"], url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80", cat: "groceries" },
        { keys: ["banana", "bananas"], url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80", cat: "groceries" },
        { keys: ["coffee", "espresso", "beans"], url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80", cat: "groceries" },
        { keys: ["bread", "bakery", "loaf", "grocery", "groceries"], url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80", cat: "groceries" }
    ];

    const CATEGORY_DEFAULTS = {
        "beauty": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80",
        "fragrances": "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80",
        "furniture": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
        "groceries": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
        "home decoration": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80",
        "kitchen accessories": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
        "laptops": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80",
        "mens shirts": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
        "mens shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        "mens watches": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        "mobile accessories": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=600&q=80"
    };

    function escapeRegex(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function normalizeCat(c) {
        return String(c || "")
            .toLowerCase()
            .replace(/['’]/g, "")
            .replace(/[-_]+/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function getInlineFallback(title, category) {
        const safeTitle = String(title || "Product").slice(0, 26).replace(/[<>&]/g, "");
        const safeCat = String(category || "ShopSphere").toUpperCase().replace(/[<>&]/g, "");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
            <rect width="400" height="240" fill="#fdf8fa"/>
            <rect x="8" y="8" width="384" height="224" rx="14" fill="none" stroke="#f1dce6" stroke-width="2"/>
            <text x="200" y="112" text-anchor="middle" fill="#1f2933" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${safeTitle}</text>
            <text x="200" y="138" text-anchor="middle" fill="#0f766e" font-family="Arial, sans-serif" font-size="12" font-weight="bold">${safeCat}</text>
        </svg>`;
        return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }

    function pickExactImage(product) {
        const title = String(product?.title || "").toLowerCase();
        const desc = String(product?.description || "").toLowerCase();
        const cat = normalizeCat(product?.category);

        // 1. Highest priority: Title match
        for (const entry of EXACT_MATCHES) {
            for (const kw of entry.keys) {
                const re = new RegExp(`\\b${escapeRegex(kw)}s?\\b`, "i");
                if (re.test(title)) return entry.url;
            }
        }

        // 2. Second priority: Description match
        for (const entry of EXACT_MATCHES) {
            for (const kw of entry.keys) {
                const re = new RegExp(`\\b${escapeRegex(kw)}s?\\b`, "i");
                if (re.test(desc)) return entry.url;
            }
        }

        // 3. Category match
        if (CATEGORY_DEFAULTS[cat]) {
            return CATEGORY_DEFAULTS[cat];
        }

        return CATEGORY_DEFAULTS["beauty"];
    }

    function updateAllImages() {
        const catalog = Array.isArray(window.allProducts) ? window.allProducts : [];
        const byId = new Map(catalog.map(p => [String(p.id), p]));

        const params = new URLSearchParams(window.location.search);
        const queryId = String(params.get("id") || "").trim();

        const cards = document.querySelectorAll(".product-card, .cart-item, .cart-card, #product-detail, #product-details, .product-detail, main");
        cards.forEach(card => {
            const imgs = card.matches("img") ? [card] : Array.from(card.querySelectorAll("img"));
            imgs.forEach(img => {
                if (img.closest(".product-card") && !card.matches(".product-card")) return;

                const link = card.querySelector("a[href*='id=']");
                let prodId = img.dataset.productId || card.dataset.productId || "";
                if (!prodId && link) {
                    const m = link.getAttribute("href").match(/[?&]id=([^&]+)/);
                    if (m) prodId = decodeURIComponent(m[1]);
                }
                if (!prodId && queryId && /product\.html/i.test(window.location.pathname)) {
                    prodId = queryId;
                }

                const title =
                    card.querySelector("h1, h2, h3, h4, .product-title, .cart-title")?.textContent?.trim() ||
                    img.alt ||
                    "Product";
                const description =
                    card.querySelector("p, .product-description, .description, .cart-desc")?.textContent?.trim() ||
                    "";
                const category =
                    card.querySelector(".product-badge, .product-category, .category, .cart-category")?.textContent?.trim() ||
                    "";

                const catalogItem = byId.get(prodId) || {};
                const merged = {
                    ...catalogItem,
                    title: title || catalogItem.title || "",
                    description: `${description} ${catalogItem.description || ""}`.trim(),
                    category: category || catalogItem.category || ""
                };

                const targetUrl = pickExactImage(merged);
                img.style.objectFit = "cover";
                img.style.display = "block";

                img.onerror = function () {
                    this.onerror = null;
                    this.src = getInlineFallback(merged.title, merged.category);
                };

                const isBroken = img.complete && img.naturalWidth === 0;
                if (img.dataset.appliedUrl !== targetUrl || !img.getAttribute("src") || isBroken) {
                    img.dataset.appliedUrl = targetUrl;
                    img.src = targetUrl;
                }
            });
        });
    }

    const obsTarget = document.getElementById("shop-products") || document.body;
    new MutationObserver(updateAllImages).observe(obsTarget, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", () => {
        updateAllImages();
        setTimeout(updateAllImages, 150);
        setTimeout(updateAllImages, 600);
    });
    window.addEventListener("load", () => {
        updateAllImages();
        setTimeout(updateAllImages, 300);
    });
})();