document.addEventListener('DOMContentLoaded', () => {
    // Migration: Check for old 'likedProducts' and move to 'wishlist' if needed
    migrateLegacyWishlist();

    updateWishlistUI();

    // Event delegation for heart icons
    document.body.addEventListener('click', (e) => {
        // Check for heart icon click
        const heartBtn = e.target.closest('.heart-icon') || e.target.closest('.btn-heart');
        if (heartBtn) {
            e.preventDefault();
            e.stopPropagation(); // Prevent navigation if inside <a>
            toggleWishlist(heartBtn);
        }
    });

    // Initial Render for Liked Page
    if (window.location.pathname.includes('liked.html') || window.location.href.includes('liked.html')) {
        renderLikedPage();
    } else {
        updateWishlistUI();
    }

    // Event delegation for Add to Cart on Liked Page (since elements are dynamic)
    const likedGrid = document.querySelector('.liked-products-grid');
    if (likedGrid) {
        likedGrid.addEventListener('click', (e) => {
            const btn = e.target.closest('.add-to-cart-btn');
            if (btn) {
                e.preventDefault();
                e.stopPropagation();
                
                if (typeof globalAddToCart === 'function' && typeof extractCardData === 'function') {
                    const card = btn.closest('.product-card');
                    const product = extractCardData(card);
                    globalAddToCart(product, btn);
                } else {
                    console.error("cart.js missing!");
                    alert("Unable to add to cart. Please refresh or contact support.");
                }
            }
        });
    }
});

function getWishlist() {
    try {
        return JSON.parse(localStorage.getItem('wishlist')) || [];
    } catch (e) {
        return [];
    }
}

function saveWishlist(wishlist) {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
}

function migrateLegacyWishlist() {
    const legacy = localStorage.getItem('likedProducts');
    if (legacy) {
        try {
            const legacyItems = JSON.parse(legacy);
            // This was just an array of names strings in the old version
            // We can't fully reconstruct objects from names alone easily without the DOM,
            // but we can at least ensure we don't break. 
            // For now, we'll just leave them be or you could clear them to avoid confusion.
            // console.log("Legacy items found:", legacyItems);
        } catch (e) {}
    }
}

function toggleWishlist(element) {
    let product = extractProductData(element);
    if (!product) {
        console.error("Could not extract product data from element", element);
        return;
    }

    let wishlist = getWishlist();
    // Use name as unique identifier
    const existingIndex = wishlist.findIndex(p => p.name === product.name);

    if (existingIndex > -1) {
        // Remove from wishlist
        wishlist.splice(existingIndex, 1);
        removeLikedState(element);
        removeLikedState(element);
    } else {
        // Add to wishlist
        wishlist.push(product);
        addLikedState(element);
        addLikedState(element);
    }

    saveWishlist(wishlist);
    
    // If on liked items page, re-render immediately
    if (window.location.pathname.includes('liked.html') || window.location.href.includes('liked.html')) {
        renderLikedPage();
    } else {
        // Sync other buttons for same product on the page (e.g. in sliders)
        syncHeartButtons(product.name, existingIndex === -1);
    }
}

function extractProductData(element) {
    // Case 1: Product Card
    const card = element.closest('.product-card');
    if (card) {
        const titleEl = card.querySelector('h4');
        const title = card.dataset.name || (titleEl ? titleEl.textContent.trim() : "Unknown Product");
        const category = card.dataset.category || card.querySelector('.category')?.textContent.trim() || 'Electronics';
        let img = card.querySelector('img') ? card.querySelector('img').src : '';
        
        // Ensure we store a cleaned path if possible, but absolute property is usually safest for re-use
        // unless we want to fix it relative to where we are. 
        
        const price = card.querySelector('.current-price')?.textContent.trim() || '';
        const oldPrice = card.querySelector('.old-price')?.textContent.trim() || '';
        const discount = card.querySelector('.discount-badge')?.textContent.trim() || '';
        const rating = card.querySelector('.rating')?.textContent.trim() || '';
        const features = card.querySelector('.feature-tags')?.innerHTML || '';

        return {
            name: title,
            category: category,
            image: img,
            price: price,
            oldPrice: oldPrice,
            discount: discount,
            rating: rating,
            featureTagsHtml: features
        };
    }

    // Case 2: Product Detail Page (Main Section)
    const infoPanel = element.closest('.product-info-panel');
    if (infoPanel) {
        const title = infoPanel.querySelector('.product-title').textContent.trim();
        const mainImage = document.querySelector('.main-image img') ? document.querySelector('.main-image img').src : '';
        const price = infoPanel.querySelector('.price-box')?.textContent.split('\n')[0].trim() || ''; 
        const rating = infoPanel.querySelector('.score')?.textContent.trim() || '';

        return {
            name: title,
            category: 'Electronics',
            image: mainImage,
            price: price,
            oldPrice: '',
            discount: '',
            rating: `<span class="stars">★★★★★</span> ${rating}`,
            featureTagsHtml: ''
        };
    }

    return null;
}

function addLikedState(element) {
    element.classList.add('liked');
    // Force specific styling that overrides CSS just in case
    if (element.classList.contains('heart-icon')) {
        element.textContent = '♥'; // Use text content safe char
        element.style.color = '#ff5a5a';
        element.style.fontWeight = 'bold'; // ensure visibility
    } else if (element.classList.contains('btn-heart')) {
        element.innerHTML = '<i class="fa-solid fa-heart" style="color: #ff5a5a;"></i>';
    }
}

function removeLikedState(element) {
    element.classList.remove('liked');
    if (element.classList.contains('heart-icon')) {
        element.textContent = '♡';
        element.style.color = ''; 
        element.style.fontWeight = '';
    } else if (element.classList.contains('btn-heart')) {
        element.innerHTML = '<i class="fa-solid fa-heart"></i>'; 
    }
}

function syncHeartButtons(productName, isLiked) {
    const hearts = document.querySelectorAll('.heart-icon, .btn-heart');
    hearts.forEach(heart => {
        const prod = extractProductData(heart);
        if (prod && prod.name === productName) {
            if (isLiked) addLikedState(heart);
            else removeLikedState(heart);
        }
    });
}

function updateWishlistUI() {
    updateWishlistCount();
    
    const wishlist = getWishlist();
    const hearts = document.querySelectorAll('.heart-icon, .btn-heart');
    
    hearts.forEach(heart => {
        const prod = extractProductData(heart);
        if (prod && wishlist.some(p => p.name === prod.name)) {
            addLikedState(heart);
        } else {
            removeLikedState(heart);
        }
    });

    // Special handler for Liked Page
    if (window.location.pathname.includes('liked.html') || window.location.href.includes('liked.html')) {
        renderLikedPage();
    }
}

function updateWishlistCount() {
    const count = getWishlist().length;
    
    // Header Badge
    const badge = document.getElementById('liked-badge');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
        // Ensure flex properties
        badge.style.justifyContent = 'center';
        badge.style.alignItems = 'center';
    }

    // Title Count (on liked page)
    const titleCount = document.querySelector('.liked-count');
    if (titleCount) {
        titleCount.textContent = count;
    }
}

function renderLikedPage() {
    const grid = document.querySelector('.liked-products-grid');
    const emptyState = document.querySelector('.liked-empty-state');
    
    if (!grid) return;

    const wishlist = getWishlist();
    grid.innerHTML = '';

    if (wishlist.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        grid.style.display = 'none';
    } else {
        if (emptyState) emptyState.style.display = 'none';
        grid.style.display = 'grid'; // Ensure grid layout

        wishlist.forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-card minimal';
            // Important: attach data attributes so functionality continues to work inside liked page
            card.dataset.name = item.name;
            card.dataset.category = item.category;
            
            // Fix Image Path for Templates Folder
            // If we are in /templates/, and image is /images/, we might need to adjust
            // However, item.image from .src property is absolute, so it should be fine.
            // Just in case it was saved as relative:
            let displayImage = item.image;
            if (displayImage && !displayImage.startsWith('http') && !displayImage.startsWith('file')) {
                 // It's relative. If we are in templates and it starts with images/, add ../
                 if (displayImage.startsWith('images/')) {
                     displayImage = '../' + displayImage;
                 }
            }

            card.innerHTML = `
                <span class="heart-icon liked" style="color:#ff5a5a; font-weight:bold;">♥</span>
                ${item.discount ? `<span class="discount-badge">${item.discount}</span>` : ''}
                <a href="product.html" style="text-decoration: none; color: inherit;">
                    <img src="${displayImage}" alt="${item.name}" 
                         onerror="this.src='https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&q=80'">
                    <p class="category">${item.category}</p>
                    <h4>${item.name}</h4>
                </a>
                <div class="feature-tags">
                   ${item.featureTagsHtml || ''}
                </div>
                <div class="rating">${item.rating || '<span>★★★★★</span> 5.0'}</div>
                <div class="price-row">
                    <span class="current-price">${item.price}</span>
                    ${item.oldPrice ? `<span class="old-price">${item.oldPrice}</span>` : ''}
                </div>
                <button class="add-to-cart-btn">
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                     Add to Cart
                </button>
            `;
            grid.appendChild(card);
        });
    }
    updateWishlistCount();
}
