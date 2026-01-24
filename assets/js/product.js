document.addEventListener('DOMContentLoaded', () => {
    const btnBuy = document.querySelector(".btn-buy");
    const productTitle = document.querySelector(".product-title");
    
    displayBranchStock();

    if (btnBuy && productTitle) {
        btnBuy.addEventListener("click", () => {
             addToCartMainProduct();
        });
    }

    const thumbnails = document.querySelectorAll(".thumb");
    const mainImage = document.querySelector(".main-image img");

    thumbnails.forEach(thumb => {
        thumb.addEventListener("click", () => {
            thumbnails.forEach(t => t.classList.remove("active"));
            thumb.classList.add("active");
            
            const img = thumb.querySelector("img");
            if (img && mainImage) {
                mainImage.src = img.src;
            }
        });
    });

    function addToCartMainProduct() {
        if (typeof globalAddToCart === 'undefined') { // Check simpler variable instead of typeof function
             if (typeof addToCartGlobal === 'function') {
                 // Fallback to new global name if old one missing, though cart.js exposes globalAddToCart as well?
                 // Wait cart.js exposed addToCartGlobal = addToCart; and removed globalAddToCart
                 // I should update this to use addToCartGlobal
             }
        }
        
        // Actually, let's just look at cart.js again.
        // It exposed: window.addToCartGlobal = addToCart; window.extractProductGlobal = extractProduct;
        // So I should use addToCartGlobal here.
        
        if (typeof addToCartGlobal !== 'function') {
            console.error("cart.js not loaded!");
            return;
        }

        const currentProduct = {
            id: "main-product-artel",
            name: productTitle ? productTitle.textContent.trim() : "Unknown Product",
            image: document.querySelector(".main-image img") ? document.querySelector(".main-image img").src : "",
            price: 4500000, 
            priceText: "4,500,000 sum", 
            oldPriceText: "5,000,000 sum",
            features: ["No frost", "Inverter", "250L"], 
            quantity: 1,
            category: "Kitchen Appliances"
        };

        addToCartGlobal(currentProduct, btnBuy);
    }

    function displayBranchStock() {
        const stockStatusEl = document.querySelector(".stock-status");
        if (!stockStatusEl) return;

        const branches = [
            { name: "Chilanzar branch", count: Math.floor(Math.random() * 8) + 2 }, 
            { name: "Yunusabad branch", count: Math.floor(Math.random() * 5) + 1 },
            { name: "Tashkent City", count: Math.floor(Math.random() * 3) }
        ];

        const details = branches
            .filter(b => b.count > 0)
            .map(b => `${b.name}(${b.count})`)
            .join(", ");

        stockStatusEl.innerHTML = `In stock: <span class="stock-count" style="color: #4C8787; font-weight:600;">${details}</span>`;
    }
});
