document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTS ---
    const btnHeart = document.querySelector(".btn-heart");
    const btnBuy = document.querySelector(".btn-buy");
    const productTitle = document.querySelector(".product-title");
    
    // Header Badges (We will assume these exist or handle their absence gracefully)
    const cartIconBox = document.querySelector("a[href='cart.html']");
    const likedIconBox = document.querySelector("a[href='liked.html']");
    
    // --- STATE ---
    let savedLikes = JSON.parse(localStorage.getItem('likedProducts')) || [];
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    // Recalculate count from actual items to be safe
    let cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    
    // Constants
    const USD_TO_UZS = 12135;

    // --- INITIALIZATION ---
    initializeBadges();
    // --- INITIALIZATION ---
    initializeBadges();
    checkIfLiked();
    restoreCardLikes();
    displayBranchStock();

    // --- EVENT LISTENERS ---

    // 1. Like Button
    if (btnHeart && productTitle) {
        btnHeart.addEventListener("click", () => {
            toggleLike();
        });
    }

    // 2. Buy Button
    if (btnBuy) {
        btnBuy.addEventListener("click", () => {
             addToCart();
        });
    }

    // 3. Image Gallery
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

    // 4. Similar Products Likes
    const cardHearts = document.querySelectorAll(".product-card .heart-icon");
    cardHearts.forEach(heart => {
        heart.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleCardLike(heart);
        });
    });

    // 5. Similar Products Add to Cart
    const similarAddBtns = document.querySelectorAll(".add-to-cart-btn");
    similarAddBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
             e.preventDefault(); 
             const card = btn.closest(".product-card");
             addCardToCart(card, btn);
        });
    });

    // --- FUNCTIONS ---

    function checkIfLiked() {
        if (!productTitle) return;
        const name = productTitle.textContent.trim();
        if (savedLikes.includes(name)) {
            btnHeart.classList.add("liked");
            btnHeart.style.color = "#ff5a5a";
            btnHeart.innerHTML = '<i class="fa-solid fa-heart"></i>'; // Ensure filled heart
        } else {
            btnHeart.classList.remove("liked");
            btnHeart.style.color = "";
            // Optionally change icon to outline if you had one, but currently it seems to be solid icon just changing color
        }
    }

    function toggleLike() {
        if (!productTitle) return;
        const name = productTitle.textContent.trim();
        const icon = btnHeart.querySelector("i");

        if (savedLikes.includes(name)) {
            // Unlike
            savedLikes = savedLikes.filter(item => item !== name);
            btnHeart.classList.remove("liked");
            btnHeart.style.color = "";
        } else {
            // Like
            savedLikes.push(name);
            btnHeart.classList.add("liked");
            btnHeart.style.color = "#ff5a5a";
        }
        
        localStorage.setItem('likedProducts', JSON.stringify(savedLikes));
        updateLikedBadge();
    }

    function addToCart() {
        // Collect Main Product Data
        const currentProduct = {
            id: "main-product-artel", // Fixed ID for demo or unique
            name: productTitle ? productTitle.textContent.trim() : "Unknown Product",
            image: document.querySelector(".main-image img") ? document.querySelector(".main-image img").src : "",
            price: 4500000, 
            priceText: "4,500,000 sum", 
            oldPriceText: "5,000,000 sum",
            features: ["No frost", "Inverter", "250L"], 
            quantity: 1
        };

        saveItemToCart(currentProduct);

        // Visual Feedback
        const originalContent = btnBuy.innerHTML;
        btnBuy.innerHTML = '<i class="fa-solid fa-check"></i> Added';
        btnBuy.style.background = '#3d6b6b'; 
        
        setTimeout(() => {
            btnBuy.innerHTML = originalContent;
            btnBuy.style.background = '';
        }, 1500);
    }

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
         btn.innerHTML = '<i class="fa-solid fa-check"></i>';
         btn.style.background = '#3d6b6b';
         btn.style.color = '#fff';
         
         setTimeout(() => {
             btn.innerHTML = originalContent;
             btn.style.background = '';
             btn.style.color = '';
         }, 1500);
    }

    function saveItemToCart(product) {
        // Refresh state from storage to be safe
        cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        
        const existingItem = cartItems.find(item => item.name === product.name);
        
        if(existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push(product);
        }
        
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        
        // Update Count
        cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        localStorage.setItem('cartCount', cartCount);
        updateCartBadge();
    }

    // --- BADGE MANAGEMENT ---
    // Note: This duplicates logic from discover.js somewhat but is necessary for this page
    // unless we had a shared 'main.js'. 

    function initializeBadges() {
        createBadgeElementsIfNeeded();
        updateCartBadge();
        updateLikedBadge();
    }

    function createBadgeElementsIfNeeded() {
        // Check/Create Cart Badge
        if (cartIconBox) {
            let badge = document.getElementById("cart-badge");
            if (!badge) {
                badge = document.createElement("span");
                badge.id = "cart-badge";
                badge.style.cssText = "position: absolute; top: -5px; right: -5px; background: red; color: white; font-size: 10px; border-radius: 50%; padding: 2px 5px; display: none;";
                cartIconBox.style.position = "relative";
                cartIconBox.appendChild(badge);
            }
        }

        // Check/Create Liked Badge
        if (likedIconBox) {
            let badge = document.getElementById("liked-badge");
            if (!badge) {
                badge = document.createElement("span");
                badge.id = "liked-badge";
                badge.style.cssText = "position: absolute; top: -5px; right: -5px; background: red; color: white; font-size: 10px; border-radius: 50%; padding: 2px 5px; display: none;";
                likedIconBox.style.position = "relative";
                likedIconBox.appendChild(badge);
            }
        }
    }

    function updateCartBadge() {
        const badge = document.getElementById("cart-badge");
        if (badge) {
            badge.textContent = cartCount;
            badge.style.display = cartCount > 0 ? "flex" : "none";
            // Flex centering if we want to be fancy, but simple block/flex works
            badge.style.justifyContent = "center";
            badge.style.alignItems = "center";
        }
    }

    function updateLikedBadge() {
        const badge = document.getElementById("liked-badge");
        if (badge) {
            badge.textContent = savedLikes.length;
            badge.style.display = savedLikes.length > 0 ? "flex" : "none";
            badge.style.justifyContent = "center";
            badge.style.alignItems = "center";
        }
    }

    function toggleCardLike(heart) {
        const card = heart.closest(".product-card");
        const title = card.querySelector("h4").textContent.trim();
        
        heart.classList.toggle("liked");
        
        if (heart.classList.contains("liked")) {
             heart.textContent = "♥";
             heart.style.color = "#ff5a5a";
             if (!savedLikes.includes(title)) savedLikes.push(title);
        } else {
             heart.textContent = "♡";
             heart.style.color = "";
             savedLikes = savedLikes.filter(t => t !== title);
        }
        localStorage.setItem('likedProducts', JSON.stringify(savedLikes));
        updateLikedBadge();
        // Sync with main button if applicable
        checkIfLiked(); 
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

        // Calculate total
        const totalStock = branches.reduce((acc, b) => acc + b.count, 0);
        
        // Format string: "Chilanzar branch(5), Yunusabad branch(3)..."
        const details = branches
            .filter(b => b.count > 0)
            .map(b => `${b.name}(${b.count})`)
            .join(", ");

        // Update DOM
        // We keep "In stock:" text and replace the count span with our details
        // Or we can replace the whole innerHTML to be safe
        stockStatusEl.innerHTML = `In stock: <span class="stock-count" style="color: #4C8787; font-weight:600;">${details}</span>`;
    }
    
    function restoreCardLikes() {
        const cardHearts = document.querySelectorAll(".product-card .heart-icon");
        cardHearts.forEach(heart => {
            const card = heart.closest(".product-card");
            const title = card.querySelector("h4").textContent.trim();
            if (savedLikes.includes(title)) {
                heart.classList.add("liked");
                heart.textContent = "♥";
                heart.style.color = "#ff5a5a";
            }
        });
    }
});
