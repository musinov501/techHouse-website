document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTS ---
    const searchInput = document.querySelector(".products-search-bar input");
    const productCards = document.querySelectorAll(".product-card");
    
    // Filter Elements
    const minPriceInput = document.querySelector(".range-box:first-child input");
    const maxPriceInput = document.querySelector(".range-box:last-child input");
    const brandCheckboxes = document.querySelectorAll(".brand-item input");
    const clearPriceBtn = document.querySelector(".group-title .clear-btn");

    // Header Badges
    const cartBadge = document.getElementById("cart-badge"); // Ensure text is consistent with other pages if present
    const likedBadge = document.getElementById("liked-badge");

    // --- STATE ---
    let savedLikes = JSON.parse(localStorage.getItem('likedProducts')) || [];
    let cartCount = parseInt(localStorage.getItem('cartCount')) || 0;

    // --- INITIALIZATION ---
    initializeBadges();
    restoreLikedState();
    
    // --- EVENT LISTENERS ---
    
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

    // Liked / Heart Icons Logic
    const hearts = document.querySelectorAll(".heart-icon");
    hearts.forEach(heart => {
        heart.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleLike(heart);
        });
    });

    // Add to Cart Buttons
    const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");
    addToCartBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const card = btn.closest(".product-card");
            addCardToCart(card, btn);
        });
    });

    function addCardToCart(card, btn) {
         const name = card.querySelector("h4") ? card.querySelector("h4").textContent.trim() : "Unknown";
         const imgEl = card.querySelector("img");
         const image = imgEl ? imgEl.src : "";
         
         // Extract Price and Convert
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
         }

         // Features
         const features = [];
         const tagEls = card.querySelectorAll(".feature-tags span");
         tagEls.forEach(t => features.push(t.textContent.trim()));

         const product = {
             id: Date.now() + Math.random(),
             name: name,
             image: image,
             price: price, 
             priceText: price.toLocaleString() + " sum", 
             oldPriceText: "", 
             features: features, 
             quantity: 1
         };
         
         saveItemToCart(product);
         
         // Visual Feedback
         const originalContent = btn.innerHTML;
         btn.innerHTML = '✔ Added';
         btn.style.background = '#3d6b6b';
         btn.style.color = '#fff';
         
         setTimeout(() => {
             btn.innerHTML = originalContent;
             btn.style.background = '';
             btn.style.color = '';
         }, 1500);
    }

    function saveItemToCart(product) {
        let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        
        const existingItem = cartItems.find(item => item.name === product.name);
        
        if(existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push(product);
        }
        
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        
        // Update global count
        const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        localStorage.setItem('cartCount', totalCount);
        
        // Update local var if used by other functions
        cartCount = totalCount;
        updateCartBadge();
    }

    // --- FUNCTIONS ---

    // --- FILTER TOGGLE ---
    const filterHeader = document.querySelector(".filter-sidebar .sidebar-header");
    const filterSidebar = document.querySelector(".filter-sidebar");
    
    // Default state: check if we should start closed? 
    // The user said "make the box named filtering to be opened and closed where it is needed".
    // Usually on desktop it stays open, on mobile it toggles. 
    // But since the request is general, let's make it togglable everywhere, or maybe default closed on mobile.
    
    if (filterHeader && filterSidebar) {
        // Initialize state logic if needed
        // For now, let's assume it starts open (CSS default) or specified in HTML.
        
        filterHeader.addEventListener("click", () => {
            filterSidebar.classList.toggle("closed");
            
            // Rotate Icon
            const icon = filterHeader.querySelector(".fa-chevron-down");
            if(icon) {
                // If it's closed, icon should point down (default) or right?
                // Visual preference: Open = Down, Closed = Right (or reversed)
                // Let's say: when closed (height small), arrow points right/up. When open, arrow points down.
                // Or simply rotate 180.
                if (filterSidebar.classList.contains("closed")) {
                     icon.style.transform = "rotate(-90deg)";
                } else {
                     icon.style.transform = "rotate(0deg)";
                }
            }
        });
    }

    // Toggle individual filter groups logic if needed
    const groupTitles = document.querySelectorAll(".group-title");
    groupTitles.forEach(title => {
        title.addEventListener("click", () => {
             const group = title.parentElement;
             group.classList.toggle("closed"); // CSS would need to handle .closed { height: 40px; overflow: hidden; }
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
    
    // Color filtering selection
    const colorItems = document.querySelectorAll(".color-options .color-item");
    colorItems.forEach(item => {
        item.addEventListener("click", () => {
             item.classList.toggle("selected");
             // Visual cue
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

    // --- CURRENCY CONVERSION ---
    const USD_TO_UZS = 12135;

    function applyFilters() {
        // Search
        const searchText = searchInput ? searchInput.value.toLowerCase().trim() : "";
        
        // Price (Values are in SUM based on HTML inputs like 2000000)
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
            // Extract raw number from price text (e.g., "$899" -> 899)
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
            
            // 4. Origin Matching (Requires data-origin attribute or assumed property, defaulting to true if none selected)
            let matchesOrigin = true;
            if (selectedOrigins.length > 0) {
                const cardOrigin = card.dataset.origin ? card.dataset.origin.toLowerCase() : ""; // Need to add to HTML
                matchesOrigin = selectedOrigins.includes(cardOrigin);
            }
            
            // 5. Color Matching (Requires data-color attribute)
            let matchesColor = true;
            if (selectedColors.length > 0) {
                const cardColor = card.dataset.color ? card.dataset.color.toLowerCase() : ""; // Need to add to HTML
                matchesColor = selectedColors.includes(cardColor);
            }

            if (matchesSearch && matchesPrice && matchesBrand && matchesOrigin && matchesColor) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    }

    // Like Functions
    function toggleLike(heart) {
        heart.classList.toggle("liked");
        // Update Icons visual state
        if(heart.classList.contains("liked")) {
           heart.textContent = "♥";
           heart.style.color = "#ff5a5a";
        } else {
           heart.textContent = "♡";
           heart.style.color = "";
        }

        const card = heart.closest(".product-card");
        const productName = card.querySelector("h4").textContent.trim();

        if (heart.classList.contains("liked")) {
            if (!savedLikes.includes(productName)) savedLikes.push(productName);
        } else {
            const index = savedLikes.indexOf(productName);
            if (index > -1) savedLikes.splice(index, 1);
        }
        localStorage.setItem('likedProducts', JSON.stringify(savedLikes));
        updateLikedBadge();
    }

    function restoreLikedState() {
        // Restore hearts based on product name
        const hearts = document.querySelectorAll(".heart-icon");
        hearts.forEach(heart => {
            const card = heart.closest(".product-card");
            const productName = card.querySelector("h4").textContent.trim();
            if (savedLikes.includes(productName)) {
                heart.classList.add("liked");
                heart.textContent = "♥";
                heart.style.color = "#ff5a5a";
            }
        });
        updateLikedBadge();
    }

    function updateLikedBadge() {
        if (likedBadge) {
            likedBadge.textContent = savedLikes.length;
            likedBadge.style.display = savedLikes.length > 0 ? "flex" : "none";
        }
    }

    // Cart Functions
    function initializeBadges() {
        updateCartBadge();
        updateLikedBadge();
    }

    function updateCartBadge() {
        if (cartBadge) {
            cartBadge.textContent = cartCount;
            cartBadge.style.display = cartCount > 0 ? "flex" : "none";
        }
    }

});
