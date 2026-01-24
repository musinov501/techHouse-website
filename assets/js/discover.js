document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTS ---
    const searchInput = document.querySelector(".products-search-bar input");
    const productCards = document.querySelectorAll(".product-card");
    
    // Filter Elements
    const minPriceInput = document.querySelector(".range-box:first-child input");
    const maxPriceInput = document.querySelector(".range-box:last-child input");
    const brandCheckboxes = document.querySelectorAll(".brand-item input");
    const clearPriceBtn = document.querySelector(".group-title .clear-btn");

    // --- EVENT LISTENERS FOR FILTERS ---
    
    // Search
    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    // Price Inputs
    if (minPriceInput) minPriceInput.addEventListener("input", applyFilters);
    if (maxPriceInput) maxPriceInput.addEventListener("input", applyFilters);

    // Brand Checkboxes
    brandCheckboxes.forEach(cb => {
        cb.addEventListener("change", applyFilters);
    });

    // Clear Buttons
    if (clearPriceBtn) {
        clearPriceBtn.addEventListener("click", (e) => {
            e.preventDefault();
            minPriceInput.value = "";
            maxPriceInput.value = "";
            applyFilters();
        });
    }

    // --- CART & WISHLIST WIRING ---
    // Note: 'wishlist.js' handles the heart icons and badges.
    // 'cart-utils.js' handles the global cart badge.
    // We only need to wire up the "Add to Cart" buttons here.



    // --- FILTER UI TOGGLES ---
    const filterHeader = document.querySelector(".filter-sidebar .sidebar-header");
    const filterSidebar = document.querySelector(".filter-sidebar");
    
    if (filterHeader && filterSidebar) {
        filterHeader.addEventListener("click", () => {
            filterSidebar.classList.toggle("closed");
            // Rotate Icon
            const icon = filterHeader.querySelector(".fa-chevron-down");
            if(icon) {
                if (filterSidebar.classList.contains("closed")) {
                     icon.style.transform = "rotate(-90deg)";
                } else {
                     icon.style.transform = "rotate(0deg)";
                }
            }
        });
    }

    const groupTitles = document.querySelectorAll(".group-title");
    groupTitles.forEach(title => {
        title.addEventListener("click", () => {
             const group = title.parentElement;
             group.classList.toggle("closed"); 
        });
    });

    const originButtons = document.querySelectorAll(".origin-tags button");
    originButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            btn.classList.toggle("selected");
            if (btn.classList.contains("selected")) {
                btn.style.background = "#4C8787";
                btn.style.color = "#fff";
            } else {
                btn.style.background = "";
                btn.style.color = "";
            }
            applyFilters();
        });
    });
    
    const colorItems = document.querySelectorAll(".color-options .color-item");
    colorItems.forEach(item => {
        item.addEventListener("click", () => {
             item.classList.toggle("selected");
             if (item.classList.contains("selected")) {
                 item.style.fontWeight = "bold";
                 item.style.background = "#f0f0f0";
                 item.style.borderRadius = "4px";
             } else {
                 item.style.fontWeight = "normal";
                 item.style.background = "transparent";
             }
             applyFilters();
        });
    });

    // --- FILTERING LOGIC ---
    const USD_TO_UZS = 12135;

    function applyFilters() {
        // Search
        const searchText = searchInput ? searchInput.value.toLowerCase().trim() : "";
        
        // Price
        const minPriceSum = minPriceInput && minPriceInput.value ? parseFloat(minPriceInput.value) : 0;
        const maxPriceSum = maxPriceInput && maxPriceInput.value ? parseFloat(maxPriceInput.value) : Infinity;
        
        // Brands
        const selectedBrands = Array.from(brandCheckboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.nextElementSibling.textContent.trim().toLowerCase());
            
        // Origin
        const selectedOrigins = Array.from(document.querySelectorAll(".origin-tags button.selected"))
            .map(btn => btn.textContent.trim().toLowerCase());
            
        // Color
        const selectedColors = Array.from(document.querySelectorAll(".color-options .color-item.selected"))
            .map(item => item.textContent.trim().toLowerCase());

        productCards.forEach(card => {
            // 1. Search Text Matching
            const title = card.querySelector("h4").textContent.toLowerCase();
            const matchesSearch = title.includes(searchText);

            // 2. Price Matching (Convert Card Price ($) to Sum)
            const priceText = card.querySelector(".current-price").textContent.replace(/[^0-9.]/g, '');
            const priceUSD = parseFloat(priceText);
            
            let matchesPrice = true;
            if (!isNaN(priceUSD)) {
                const priceSum = priceUSD * USD_TO_UZS;
                matchesPrice = (priceSum >= minPriceSum && priceSum <= maxPriceSum);
            }

            // 3. Brand Matching
            let matchesBrand = true;
            if (selectedBrands.length > 0) {
                const brandInTitle = selectedBrands.some(brand => title.includes(brand));
                const cardBrand = card.dataset.brand ? card.dataset.brand.toLowerCase() : "";
                matchesBrand = brandInTitle || selectedBrands.includes(cardBrand);
            }
            
            // 4. Origin Matching
            let matchesOrigin = true;
            if (selectedOrigins.length > 0) {
                const cardOrigin = card.dataset.origin ? card.dataset.origin.toLowerCase() : ""; 
                matchesOrigin = selectedOrigins.includes(cardOrigin);
            }
            
            // 5. Color Matching
            let matchesColor = true;
            if (selectedColors.length > 0) {
                const cardColor = card.dataset.color ? card.dataset.color.toLowerCase() : ""; 
                matchesColor = selectedColors.includes(cardColor);
            }

            if (matchesSearch && matchesPrice && matchesBrand && matchesOrigin && matchesColor) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    }

});
