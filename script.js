document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const searchInput = document.getElementById("searchInput");
  const productCards = document.querySelectorAll(".product-card");
  const catalogBtn = document.getElementById("catalog-btn");
  const categoryDropdown = document.getElementById("category-dropdown");
  const categoryItems = document.querySelectorAll(".category-item");
  const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");
  const cartBadge = document.getElementById("cart-badge");

  // Initial Setup handled by cart.js

  // Search Functionality
  if (searchInput) {
    searchInput.addEventListener("input", filterProducts);
  }

  function filterProducts() {
    const searchValue = searchInput.value.toLowerCase().trim();

    productCards.forEach((product) => {
      const name = (product.dataset.name || "").toLowerCase();
      const matchName = name.includes(searchValue);
      
  
      product.style.display = matchName ? "" : "none";
    });
  }

  // Catalog / Category Toggle
  if (catalogBtn && categoryDropdown) {
    catalogBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      categoryDropdown.classList.toggle("active");
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (e) => {
      if (!catalogBtn.contains(e.target) && !categoryDropdown.contains(e.target)) {
        categoryDropdown.classList.remove("active");
      }
    });

    // Category Selection
    categoryItems.forEach(item => {
      item.addEventListener("click", () => {
        const category = item.dataset.category;
        filterByCategory(category);
        categoryDropdown.classList.remove("active");
      });
    });
  }

  function filterByCategory(category) {
    document.getElementById("catalog-btn").innerHTML = category;
    if (category === 'all') {
      document.getElementById("catalog-btn").innerHTML = "☰ Catalog";
    };
    
    productCards.forEach(card => {
      const cardCategory = (card.dataset.category || "").toLowerCase();
      if (category === 'all' || cardCategory === category.toLowerCase()) {
        card.style.display = "";
      } else {
        card.style.display = "none";
      }
    });
  }


  // Add to Cart Functionality (Using Shared Utils)
  // Add to Cart Functionality


  // Brands Slider Functionality
  const brandSlider = document.querySelector('.brands-slider');
  const brandPrevBtn = document.querySelector('.brand-arrow.prev');
  const brandNextBtn = document.querySelector('.brand-arrow.next');
  const brandProgressBar = document.querySelector('.brands-progress .progress-bar');
  
  if (brandSlider && brandPrevBtn && brandNextBtn) {
    // Scroll Amount (width of card + gap)
    const scrollAmount = 200; 

    brandPrevBtn.addEventListener('click', () => {
      brandSlider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    brandNextBtn.addEventListener('click', () => {
      brandSlider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    // Update Progress Bar on Scroll
    brandSlider.addEventListener('scroll', updateProgressBar);
    
    // Initial call to set size
    updateProgressBar();
    
    function updateProgressBar() {
      const scrollLeft = brandSlider.scrollLeft;
      const scrollWidth = brandSlider.scrollWidth;
      const clientWidth = brandSlider.clientWidth;
      
      const maxScroll = scrollWidth - clientWidth;
      
      // Calculate percentage
      let percentage = (scrollLeft / maxScroll) * 100;
      
      // Clamp between 0 and 100
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;
      
      // Adjust width (keeping a minimum base width so it's visible)
      // Since CSS defines width: 30%, we can actually just move it or grow it.
      // Let's make it more of a scroll indicator that moves.
      
      // OPTION 1: Growing bar
      if (brandProgressBar) {
         brandProgressBar.style.width = `${Math.max(10, percentage)}%`; // Grow from 10% to 100%? No, that looks weird for "progress"
      }
      
      // Let's actually implement a moving indicator logic if the CSS supports it, 
      // but the CSS was: width: 30%; position: absolute; left: 0;
      // So best is to move 'left' property.
      
      if (brandProgressBar) {
        // We want the bar to move from left: 0% to left: 70% (since width is 30%)
        const maxLeft = 100 - 30; 
        const leftPos = (scrollLeft / maxScroll) * maxLeft;
        brandProgressBar.style.left = `${leftPos}%`;
      }
    }
  }
});

