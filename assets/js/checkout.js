document.addEventListener('DOMContentLoaded', () => {
    renderCheckoutSummary();
    setupPlaceOrder();
});

function renderCheckoutSummary() {
    const summaryItemsContainer = document.querySelector('.summary-items');
    const subtotalEl = document.querySelector('.summary-total-row:nth-child(2) span:last-child'); // Subtotal value
    const taxEl = document.querySelector('.summary-total-row:nth-child(4) span:last-child');      // Tax value
    const totalEl = document.querySelector('.summary-total-row.total span:last-child');           // Total value
    
    // Get cart items
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    if (!summaryItemsContainer) return;

    // Clear existing static items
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

    // Calculations
    // Note: Matches logic in cart.js or typical tax rules. 
    // HTML has static tax: 120,000 sum. Let's assume a simplified tax/discount model or just sum up.
    // For consistency with cart.js which had a discount, let's keep it simple here:
    // Subtotal = Sum of items
    // Tax = Let's say 0 for now as it wasn't in cart logic, OR keep the static if needed, 
    // but better to be dynamic. Let's make Tax approx 3-4% or fixed if we want to match the static vibe, 
    // but better to use real math. Let's say Tax is 0, since cart.js had a discount.
    // The user didn't ask for specific tax logic, just "details". 
    // Let's use 0 tax for simplicity unless requested.
    
    // Actually, looking at previous HTML, it had "Tax 120,000 sum". 
    // Let's calculated a fake tax to make it look "real" if valid.
    const tax = Math.round(subtotal * 0.05); // 5% tax example
    const total = subtotal + tax;

    // Update UI
    // 1. Subtotal
    // Find the row that says "Subtotal" (it's usually the first one with value)
    // The selectors above are brittle (nth-child), let's make them robust if possible, 
    // but sticking to the structure provided is safer for now.
    
    // Re-selecting carefully based on text content if possible or class structure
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
        
        // const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        // if (cartItems.length === 0) {
        //     alert('Your cart is empty!');
        //     return;
        // }

        // Validate form
        const requiredInputs = document.querySelectorAll('.checkout-form-section input[required]');
        let valid = true;
        
        // Remove previous error styles
        requiredInputs.forEach(input => input.style.border = '');

        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.border = '1px solid #ff5a5a'; // Red border
                valid = false;
            }
        });

        if (!valid) {
            // Simple shake animation or focus on first invalid
            const firstInvalid = document.querySelector('.checkout-form-section input[required]:invalid') || document.querySelector('.checkout-form-section input[required]');
            if(firstInvalid) firstInvalid.focus();
            
            // Show toast or alert
            alert('Please fill in all required shipping details.');
            return;
        }

        // Process Success
        // Clear Cart
        localStorage.removeItem('cartItems');
        localStorage.removeItem('cart'); // Clear backup key too
        localStorage.setItem('cartCount', '0');
        
        // Redirect to Success Page
        window.location.href = 'success.html';
    });
}

function formatPrice(num) {
    return num.toLocaleString('en-US');
}

function fixImagePath(src) {
    if (!src) return '../images/fridge.png';
    
    // If we are in templates/checkout.html (subdirectory), and path is "images/...", we need "../images/..."
    if (!src.startsWith('http') && !src.startsWith('../') && src.includes('images/')) {
        return '../' + src;
    }
    return src;
}

