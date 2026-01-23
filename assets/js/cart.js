document.addEventListener('DOMContentLoaded', () => {
    
    // --- ELEMENTS ---
    const cartContainer = document.querySelector(".cart-items-section");
    const subtotalEl = document.querySelector(".summary-row:first-child .summary-value"); // Assumes first row is subtotal
    const totalEl = document.querySelector(".total-amount");
    const checkoutBtn = document.querySelector(".checkout-btn");
    
    // Header Badge 
    const cartBadge = document.getElementById("cart-badge");

    // --- STATE ---
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    let likedItems = JSON.parse(localStorage.getItem('likedProducts')) || [];

    // --- INITIALIZATION ---
    renderCart();
    updateSummary();

    // --- RENDER ---
    function renderCart() {
        if (!cartContainer) return;
        cartContainer.innerHTML = ""; // Clear existing

        if (cartItems.length === 0) {
            cartContainer.innerHTML = "<p style='text-align:center; padding: 20px; color:#555;'>Your cart is empty.</p>";
            return;
        }

        cartItems.forEach((item, index) => {
            const card = document.createElement("div");
            card.classList.add("cart-item-card");
            
            // Build Features HTML
            let featuresHtml = "";
            if(item.features && item.features.length) {
                item.features.forEach(feat => {
                    // Quick crude logic to colorize
                    let className = "badge-pill";
                    if (feat.toLowerCase().includes("inverter")) className += " teal";
                    featuresHtml += `<span class="${className}">${feat}</span>`;
                });
            }

            card.innerHTML = `
                <div class="cart-item-main">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}" style="width:100%; height:100%; object-fit:contain;">
                    </div>
                    <div class="cart-item-details">
                        <h3 class="item-name">${item.name}</h3>
                        <div class="item-stock">
                            In stock: ${getBranchStockHtml(item.name)}
                        </div>
                        <div class="cart-item-badges">
                            ${featuresHtml}
                        </div>
                    </div>

                    <div class="cart-item-right">
                        <div class="cart-controls-top">
                            <div class="quantity-control">
                                <button class="qty-btn" data-action="decrease" data-index="${index}">-</button>
                                <span>${item.quantity}</span>
                                <button class="qty-btn" data-action="increase" data-index="${index}">+</button>
                            </div>
                            <div class="item-actions">
                                <button class="action-btn like-btn" data-index="${index}"><i class="fa-regular fa-heart"></i></button>
                                <button class="action-btn delete-btn" data-index="${index}"><i class="fa-regular fa-trash-can"></i></button>
                            </div>
                        </div>
                        <div class="price-block">
                            <div class="current-price">${formatPrice(item.price * item.quantity)} sum</div>
                            <div class="old-price" style="display:${item.oldPriceText ? 'block' : 'none'}">${item.oldPriceText || ''}</div>
                        </div>
                    </div>
                </div>
                <div class="cart-item-footer">
                    <button class="continue-btn" onclick="window.location.href='../index.html'"><i class="fa-solid fa-bag-shopping"></i> Continue shopping</button>
                    <button class="update-btn" onclick="location.reload()"><i class="fa-solid fa-rotate"></i> Update Cart</button>
                </div>
            `;
            cartContainer.appendChild(card);
        });

        attachEventListeners();
    }

    // --- EVENT LISTENERS ---
    function attachEventListeners() {
        // Quantity Buttons
        const qtyBtns = document.querySelectorAll(".qty-btn");
        qtyBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const index = btn.dataset.index;
                const action = btn.dataset.action;
                
                if (action === "increase") {
                    cartItems[index].quantity++;
                } else if (action === "decrease") {
                    if (cartItems[index].quantity > 1) {
                        cartItems[index].quantity--;
                    }
                }
                saveAndRender();
            });
        });

        // Delete Buttons
        const deleteBtns = document.querySelectorAll(".delete-btn");
        deleteBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const index = btn.dataset.index;
                cartItems.splice(index, 1);
                saveAndRender();
            });
        });

        // Like Buttons
        const likeBtns = document.querySelectorAll(".like-btn");
        likeBtns.forEach(btn => {
            const index = btn.dataset.index;
            const item = cartItems[index];

            // Check if already liked logic
            if (likedItems.includes(item.name)) {
                btn.innerHTML = '<i class="fa-solid fa-heart" style="color:#ff5a5a;"></i>';
            }

            btn.addEventListener("click", () => {
                if (!likedItems.includes(item.name)) {
                    likedItems.push(item.name);
                    localStorage.setItem('likedProducts', JSON.stringify(likedItems));
                    btn.innerHTML = '<i class="fa-solid fa-heart" style="color:#ff5a5a;"></i>';
                    alert("Added to Liked Items!");
                } else {
                    alert("Already in Liked Items!");
                }
            });
        });
    }

    // --- HELPER FUNCTIONS ---
    function saveAndRender() {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        
        // Update global count
        const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        localStorage.setItem('cartCount', totalCount);
        
        renderCart();
        updateSummary();
    }

    function updateSummary() {
        // Calculate Subtotal
        const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        
        // Discount (Fixed deduction based on hardcoded HTML for now, or percent)
        // HTML says: Including Bronze 5%: 125,000 sum. Let's apply 5% logic.
        const discountRate = 0.05; // Bronze
        const discount = subtotal * discountRate;
        const total = subtotal - discount;

        if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal) + " sum";
        
        // Update Discount Text in DOM if exists (Hardcoded in HTML, but we should update it dynamically)
        const discountEl = document.querySelector(".summary-value.discount-text");
        if (discountEl) discountEl.textContent = "-" + formatPrice(discount) + " sum";

        if (totalEl) totalEl.textContent = formatPrice(total) + " sum";
        
        // Also update the note text if needed
        const noteEl = document.querySelector(".summary-note");
        if (noteEl) noteEl.textContent = `Including Bronze 5%: ${formatPrice(discount)} sum`;
    }

    function getBranchStockHtml(itemName) {
        // Mock data
        const branches = ["Tashkent branch", "Chilanzar branch", "Sergeli branch", "Yunusabad branch", "Mirzo Ulugbek branch"];
        const numBranches = Math.floor(Math.random() * 2) + 1; // 1 to 2 branches for cleaner display

        let chosenBranches = [];
        for(let i=0; i<numBranches; i++) {
            const branch = branches[Math.floor(Math.random() * branches.length)];
            const count = Math.floor(Math.random() * 5) + 1;
            // Prevent duplicate branch names
            if (!chosenBranches.some(b => b.name === branch)) {
                chosenBranches.push({name: branch, count: count});
            }
        }
        
        if (chosenBranches.length > 0) {
            // Format: In Tashkent branch(3)
            const details = chosenBranches.map(b => `In ${b.name}(${b.count})`).join(", ");
            return `<span style="color: #4C8787; font-weight: 500;">${details}</span>`;
        } else {
            return `<span style="color: #888;">Online Only</span>`;
        }
    }

    function formatPrice(num) {
        return num.toLocaleString('en-US');
    }

});
