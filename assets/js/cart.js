// BULLETPROOF CART SYSTEM - Multiple storage fallbacks
document.addEventListener('DOMContentLoaded', () => {
    console.log("🚀 CART.JS LOADED - Bulletproof version");
    
    const CART_KEY = 'techhouse_cart';
    const BACKUP_KEY = 'techhouse_cart_backup';
    const USD_TO_UZS = 12135;

    const cartContainer = document.querySelector('.cart-items-section');
    const subtotalEl = document.querySelector('.summary-row:first-child .summary-value');
    const discountEl = document.querySelector('.summary-value.discount-text');
    const totalEl = document.querySelector('.total-amount');
    const summaryNoteEl = document.querySelector('.summary-note');
    const checkoutBtn = document.querySelector('.checkout-btn');

    let cartItems = [];

    // ============ BULLETPROOF STORAGE ============
    function saveCart() {
        const data = JSON.stringify(cartItems);
        // Save to BOTH localStorage AND sessionStorage
        try {
            localStorage.setItem(CART_KEY, data);
            localStorage.setItem(BACKUP_KEY, data);
            localStorage.setItem('cartItems', data); // Legacy support
            sessionStorage.setItem(CART_KEY, data); // Session backup
            sessionStorage.setItem('cartItems', data);
            console.log("💾 Saved to storage:", cartItems.length, "items");
        } catch (e) {
            console.error("Save error:", e);
        }
    }

    function loadCart() {
        // Try multiple sources in order of preference
        let data = localStorage.getItem(CART_KEY) ||
                   localStorage.getItem(BACKUP_KEY) ||
                   localStorage.getItem('cartItems') ||
                   sessionStorage.getItem(CART_KEY) ||
                   sessionStorage.getItem('cartItems');
        
        console.log("📦 Loading cart, raw data:", data);
        console.log("🔍 localStorage.techhouse_cart:", localStorage.getItem(CART_KEY));
        console.log("🔍 sessionStorage.techhouse_cart:", sessionStorage.getItem(CART_KEY));
        
        if (data && data !== '[]' && data !== 'null') {
            try {
                cartItems = JSON.parse(data);
                console.log("✅ Loaded:", cartItems.length, "items from storage");
                // Re-save to ensure it's in all locations
                saveCart();
            } catch (e) {
                console.error("Parse error:", e);
                cartItems = [];
            }
        } else {
            cartItems = [];
            console.log("⚠️ Cart is empty in all storage locations");
        }
        
        updateBadge();
        return cartItems;
    }

    // ============ INITIALIZATION ============
    loadCart();

    if (cartContainer) {
        console.log("📄 Cart page detected");
        renderCart();
        updateSummary();
        setupCartListeners();
    }

    // Listen for updates from other tabs
    window.addEventListener('storage', (e) => {
        if (e.key === CART_KEY || e.key === 'cartItems') {
            console.log("🔄 Storage updated from another tab");
            loadCart();
            if (cartContainer) {
                renderCart();
                updateSummary();
            }
        }
    });

    // ============ CART PAGE RENDERING ============
    function renderCart() {
        if (!cartContainer) return;

        cartContainer.innerHTML = '';
        
        if (cartItems.length === 0) {
            cartContainer.innerHTML = `
                <div style="text-align:center; padding:60px 20px; background:#fff; border-radius:24px;">
                    <i class="fa-solid fa-cart-shopping" style="font-size:64px; color:#ddd; margin-bottom:20px;"></i>
                    <h3 style="color:#333; font-family:serif; margin-bottom:10px;">Your cart is empty</h3>
                    <p style="color:#666; margin-bottom:30px;">Browse our catalog to find appliances you love.</p>
                    <a href="filter.html" style="display:inline-flex; background:#4C8787; color:white; padding:15px 30px; border-radius:12px; text-decoration:none; font-weight:600;">Start Shopping</a>
                </div>
            `;
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        cartItems.forEach((item, idx) => {
            const card = createCartCard(item, idx);
            cartContainer.appendChild(card);
        });
        
        if (checkoutBtn) checkoutBtn.disabled = false;
    }

    function createCartCard(item, idx) {
        const div = document.createElement('div');
        div.className = 'cart-item-card';
        
        const name = item.name || 'Product';
        const qty = parseInt(item.quantity) || 1;
        const price = parseFloat(item.price) || 0;
        const total = price * qty;
        
        let img = item.image || 'images/fridge.png';
        if (img.startsWith('file://')) {
            img = '../images/' + img.split('/').pop();
        } else if (img.startsWith('images/')) {
            img = '../' + img;
        }
        
        const features = (item.features || []).map(f => {
            const lower = f.toLowerCase();
            let icon = '';
            let cls = 'teal-light';
            if (lower.includes('inverter')) { icon = '<i class="fa-solid fa-rotate"></i> '; cls = 'teal-dark'; }
            else if (lower.includes('frost')) icon = '<i class="fa-regular fa-snowflake"></i> ';
            else if (lower.includes('energy')) icon = '<i class="fa-solid fa-bolt"></i> ';
            return `<span class="badge-pill ${cls}">${icon}${f}</span>`;
        }).join('');

        div.innerHTML = `
            <div class="cart-item-top">
                <div class="cart-item-image-box">
                    <img src="${img}" onerror="this.src='../images/fridge.png'" alt="${name}">
                </div>
                <div class="cart-item-info">
                    <div class="info-header-row">
                        <h3 class="item-name">${name}</h3>
                        <div class="cart-qty-wrapper">
                            <button class="qty-btn" data-action="dec" data-idx="${idx}">-</button>
                            <span>${qty}</span>
                            <button class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
                        </div>
                    </div>
                    <div class="item-stock-text">In stock</div>
                    <div class="cart-item-badges">${features}</div>
                </div>
                <div class="cart-item-right-col">
                    <div class="action-icons">
                        <button class="icon-btn" data-action="delete" data-idx="${idx}"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                    <div class="price-display">
                        <div class="current-price">${formatNum(total)} sum</div>
                    </div>
                </div>
            </div>
            <hr class="cart-divider">
            <div class="cart-item-bottom">
                <button class="btn-outline-simple" onclick="window.location.href='filter.html'">
                    <i class="fa-solid fa-bag-shopping"></i> Continue shopping
                </button>
                <button class="btn-teal-filled" onclick="location.reload()">
                    <i class="fa-solid fa-rotate"></i> Update Cart
                </button>
            </div>
        `;
        
        return div;
    }

    function setupCartListeners() {
        cartContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            
            const action = btn.dataset.action;
            const idx = parseInt(btn.dataset.idx);
            
            if (action === 'inc') {
                cartItems[idx].quantity++;
            } else if (action === 'dec') {
                if (cartItems[idx].quantity > 1) cartItems[idx].quantity--;
            } else if (action === 'delete') {
                if (confirm('Remove this item?')) {
                    cartItems.splice(idx, 1);
                }
            }
            
            saveCart();
            renderCart();
            updateSummary();
        });
    }

    function updateSummary() {
        const subtotal = cartItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        const discount = Math.round(subtotal * 0.05);
        const total = subtotal - discount;

        if (subtotalEl) subtotalEl.textContent = formatNum(subtotal) + ' sum';
        if (discountEl) discountEl.textContent = '-' + formatNum(discount) + ' sum';
        if (totalEl) totalEl.textContent = formatNum(total) + ' sum';
        if (summaryNoteEl) summaryNoteEl.textContent = `Including Bronze 5%: ${formatNum(discount)} sum`;
    }

    // ============ ADD TO CART (GLOBAL) ============
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (!btn) return;
        
        e.preventDefault();
        e.stopPropagation();
        
        const card = btn.closest('.product-card');
        if (!card) return;
        
        const product = extractProduct(card);
        addToCart(product, btn);
    });

    function addToCart(product, btn) {
        loadCart(); // Always reload first
        
        const existing = cartItems.find(i => i.name === product.name);
        if (existing) {
            existing.quantity++;
        } else {
            product.quantity = 1;
            cartItems.push(product);
        }
        
        saveCart();
        
        if (btn) {
            const orig = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
            btn.style.background = '#3d6b6b';
            setTimeout(() => {
                btn.innerHTML = orig;
                btn.style.background = '';
            }, 1500);
        }
    }

    function extractProduct(card) {
        const nameEl = card.querySelector('h4');
        const name = nameEl ? nameEl.textContent.trim() : 'Product';
        
        let img = '';
        const imgEl = card.querySelector('img');
        if (imgEl) {
            img = imgEl.src;
            if (img.startsWith('file://')) {
                img = 'images/' + img.split('/').pop();
            } else if (img.includes('images/')) {
                img = 'images/' + img.split('images/').pop();
            }
        }
        
        const catEl = card.querySelector('.category');
        const category = catEl ? catEl.textContent.trim() : '';
        
        let price = 0;
        const priceEl = card.querySelector('.current-price');
        if (priceEl) {
            const text = priceEl.textContent.trim();
            const num = parseFloat(text.replace(/[^0-9.]/g, ''));
            price = text.includes('$') ? Math.round(num * USD_TO_UZS) : num;
        }
        
        const features = [];
        card.querySelectorAll('.feature-tags span').forEach(s => {
            const t = s.textContent.trim();
            if (t) features.push(t);
        });
        
        return {
            id: Date.now() + Math.random(),
            name,
            image: img,
            category,
            price,
            features
        };
    }

    function updateBadge() {
        const count = cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0);
        const badges = document.querySelectorAll('#cart-badge');
        badges.forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    function formatNum(n) {
        return Math.round(n).toLocaleString('en-US');
    }

    // Expose globally
    window.addToCartGlobal = addToCart;
    window.extractProductGlobal = extractProduct;
});