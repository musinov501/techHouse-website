document.addEventListener('DOMContentLoaded', () => {
    renderCheckoutSummary();
    setupPlaceOrder();
});

function renderCheckoutSummary() {
    const summaryItemsContainer = document.querySelector('.summary-items');
    const subtotalEl = document.querySelector('.summary-total-row:nth-child(2) span:last-child'); 
    const taxEl = document.querySelector('.summary-total-row:nth-child(4) span:last-child');      
    const totalEl = document.querySelector('.summary-total-row.total span:last-child');           
    
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    if (!summaryItemsContainer) return;

    summaryItemsContainer.innerHTML = '';

    let subtotal = 0;

    if (cartItems.length === 0) {
        summaryItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
    } else {
        cartItems.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const itemEl = document.createElement('div');
            itemEl.className = 'summary-item';
            itemEl.innerHTML = `
                <img src="${fixImagePath(item.image)}" class="summary-item-img" alt="${item.name}" onerror="this.src='../images/fridge.png'">
                <div class="summary-item-info">
                    <h4>${item.name}</h4>
                    <p>Qty: ${item.quantity}</p>
                </div>
                <div class="summary-item-price">${formatPrice(itemTotal)}</div>
            `;
            summaryItemsContainer.appendChild(itemEl);
        });
    }

    const tax = Math.round(subtotal * 0.05); 
    const total = subtotal + tax;

    const rows = document.querySelectorAll('.summary-total-row');
    rows.forEach(row => {
        const label = row.querySelector('span:first-child').innerText.toLowerCase();
        const valEl = row.querySelector('span:last-child');
        
        if (label.includes('subtotal')) {
            valEl.innerText = formatPrice(subtotal) + ' sum';
        } else if (label.includes('tax')) {
            valEl.innerText = formatPrice(tax) + ' sum';
        } else if (label.includes('total')) {
            valEl.innerText = formatPrice(total) + ' sum';
        }
    });
}

function setupPlaceOrder() {
    const placeOrderBtn = document.querySelector('.place-order-btn');
    if (!placeOrderBtn) return;

    placeOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const requiredInputs = document.querySelectorAll('.checkout-form-section input[required]');
        let valid = true;
        
        requiredInputs.forEach(input => input.style.border = '');

        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.border = '1px solid #ff5a5a'; 
                valid = false;
            }
        });

        if (!valid) {
            const firstInvalid = document.querySelector('.checkout-form-section input[required]:invalid') || document.querySelector('.checkout-form-section input[required]');
            if(firstInvalid) firstInvalid.focus();
            
            alert('Please fill in all required shipping details.');
            return;
        }

        localStorage.removeItem('cartItems');
        localStorage.removeItem('cart'); 
        localStorage.setItem('cartCount', '0');
        
        window.location.href = 'success.html';
    });
}

function formatPrice(num) {
    return num.toLocaleString('en-US');
}

function fixImagePath(src) {
    if (!src) return '../images/fridge.png';
    
    if (!src.startsWith('http') && !src.startsWith('../') && src.includes('images/')) {
        return '../' + src;
    }
    return src;
}

