/**
 * ShopSphere - Shopping Cart Logic (js/cart.js)
 * Manages adding products to cart, quantity validation, and synchronization.
 */

async function addToCart(productId, quantity = 1) {
    const qtyToAdd = parseInt(quantity, 10);
    if (isNaN(qtyToAdd) || qtyToAdd < 1) {
        showToast("Please select a valid quantity.", "error");
        return;
    }

    let cart = getCart();
    const existingProduct = cart.find(item => item.id === productId);

    if (existingProduct) {
        existingProduct.quantity += qtyToAdd;
        saveCart(cart);
        showToast(`Updated "${existingProduct.title}" quantity in cart!`);
        return;
    }

    // Look up product from loaded page cache or fetch directly if needed
    let product = null;
    if (Array.isArray(window.allProducts)) {
        product = window.allProducts.find(item => item.id === productId);
    }
    if (!product && window.currentSingleProduct && window.currentSingleProduct.id === productId) {
        product = window.currentSingleProduct;
    }
    if (!product) {
        const wishlist = getWishlist();
        product = wishlist.find(item => item.id === productId);
    }

    if (!product) {
        try {
            const res = await fetch(`https://dummyjson.com/products/${productId}`);
            if (res.ok) {
                product = await res.json();
            }
        } catch (err) {
            console.error("Failed to fetch product for cart:", err);
        }
    }

    if (!product) {
        showToast("Could not add product to cart.", "error");
        return;
    }

    cart.push({
        id: product.id,
        title: product.title,
        price: Number(product.price),
        thumbnail: product.thumbnail,
        category: product.category || "General",
        quantity: qtyToAdd
    });

    saveCart(cart);
    showToast(`Added "${product.title}" to your cart!`);
}
