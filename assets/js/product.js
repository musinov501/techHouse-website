document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTS ---
    const btnBuy = document.querySelector(".btn-buy");
    const productTitle = document.querySelector(".product-title");
    
    // --- INITIALIZATION ---
    displayBranchStock();

    // --- EVENT LISTENERS ---

    // 1. Buy Button (Main Product)
    if (btnBuy && productTitle) {
        btnBuy.addEventListener("click", () => {
             addToCartMainProduct();
        });
    }

    // 2. Image Gallery
    const thumbnails = document.querySelectorAll(".thumb");
    const mainImage = document.querySelector(".main-image img");

    thumbnails.forEach(thumb => {
        thumb.addEventListener("click", () => {
            // Remove active class from all
            thumbnails.forEach(t => t.classList.remove("active"));
            // Add active to clicked
            thumb.classList.add("active");
            
            // Update main image
            const img = thumb.querySelector("img");
            if (img && mainImage) {
                mainImage.src = img.src;
            }
        });
    });



    // --- FUNCTIONS ---

    function addToCartMainProduct() {
        if (typeof globalAddToCart !== 'function') {
            console.error("cart.js not loaded!");
            return;
        }

        // Manually construct product object for the main detail section
        const currentProduct = {
            id: "main-product-artel", // Fixed ID for this specific template page
            name: productTitle ? productTitle.textContent.trim() : "Unknown Product",
            image: document.querySelector(".main-image img") ? document.querySelector(".main-image img").src : "",
            price: 4500000, 
            priceText: "4,500,000 sum", 
            oldPriceText: "5,000,000 sum",
            features: ["No frost", "Inverter", "250L"], 
            quantity: 1,
            category: "Kitchen Appliances" // Optional
        };

        // Use the global function
        globalAddToCart(currentProduct, btnBuy);
    }

    function displayBranchStock() {
        const stockStatusEl = document.querySelector(".stock-status");
        if (!stockStatusEl) return;

        // Mock Data for specific branches as requested
        const branches = [
            { name: "Chilanzar branch", count: Math.floor(Math.random() * 8) + 2 }, // Ensure some stock
            { name: "Yunusabad branch", count: Math.floor(Math.random() * 5) + 1 },
            { name: "Tashkent City", count: Math.floor(Math.random() * 3) }
        ];

        // Format string: "Chilanzar branch(5), Yunusabad branch(3)..."
        const details = branches
            .filter(b => b.count > 0)
            .map(b => `${b.name}(${b.count})`)
            .join(", ");

        // Update DOM
        stockStatusEl.innerHTML = `In stock: <span class="stock-count" style="color: #4C8787; font-weight:600;">${details}</span>`;
    }
});
