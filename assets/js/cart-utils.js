/* Shared Cart Utilities */

const USD_TO_UZS = 12135; // Global constant

/**
 * Main function to save a product to the cart
 * @param {Object} product - { id, name, image, price, priceText, oldPriceText, features, category, quantity }
 * @param {HTMLElement} [btn] - Optional button element for visual feedback
 */
function globalAddToCart(product, btn = null) {
    // 1. Get existing items
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    
    // 2. Check for duplicate
    const existingItem = cartItems.find(item => item.name === product.name);
    
    if(existingItem) {
        existingItem.quantity += 1;
    } else {
        // Ensure quantity is set
        if (!product.quantity) product.quantity = 1;
        cartItems.push(product);
    }
    
    // 3. Save back to storage
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    
    // 4. Update Badge
    updateGlobalCartBadge();
    
    // 5. Visual Feedback
    if (btn) {
        const originalContent = btn.innerHTML;
        const originalBg = btn.style.background;
        const originalColor = btn.style.color;

        // Smartly handle different button types (icon vs text)
        if (btn.classList.contains("btn-buy")) {
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
        } else {
            // Smaller buttons
            btn.innerHTML = '<i class="fa-solid fa-check"></i>';
        }
        
        btn.style.background = '#3d6b6b';
        btn.style.color = '#fff';
        
        setTimeout(() => {
            btn.innerHTML = originalContent;
            btn.style.background = originalBg;
            btn.style.color = originalColor;
        }, 1500);
    }
}

/**
 * Updates the Cart Badge in the header
 */
function updateGlobalCartBadge() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    
    localStorage.setItem('cartCount', totalCount);
    
    const cartBadge = document.getElementById("cart-badge");
    if (cartBadge) {
        cartBadge.textContent = totalCount;
        cartBadge.style.display = totalCount > 0 ? "flex" : "none";
    }
}

/**
 * Helper to extract standard product data from a card element
 * @param {HTMLElement} card 
 * @returns {Object} product
 */
function extractCardData(card) {
    const name = card.querySelector("h4") ? card.querySelector("h4").textContent.trim() : "Unknown Product";
    // Try to find image
    let image = "";
    const imgEl = card.querySelector("img");
    if (imgEl) image = imgEl.src;
    
    // Category
    const categoryEl = card.querySelector(".category");
    const category = categoryEl ? categoryEl.textContent.trim() : (card.dataset.category || "");

    // Price
    let price = 0;
    let priceText = "";
    const priceEl = card.querySelector(".current-price");
    if (priceEl) {
        priceText = priceEl.textContent.trim();
        let rawVal = parseFloat(priceText.replace(/[^0-9.]/g, ''));
        if (priceText.includes("$")) {
            price = Math.round(rawVal * USD_TO_UZS);
        } else {
            price = rawVal;
        }
        // If we converted, let's look nice
        if (priceText.includes("$")) {
             // It was USD, so let's format the stored text as SUM for consistency in cart
             priceText = price.toLocaleString('en-US') + " sum";
        }
    }

    // Features
    const features = [];
    const tagEls = card.querySelectorAll(".feature-tags span");
    tagEls.forEach(t => features.push(t.textContent.trim()));
    
    return {
        id: Date.now() + Math.random(),
        name: name,
        image: image,
        category: category,
        price: price,
        priceText: priceText,
        files: features, // legacy support if any
        features: features,
        quantity: 1
    };
}

// Auto-initialize badge on load
document.addEventListener('DOMContentLoaded', () => {
    updateGlobalCartBadge();
});
