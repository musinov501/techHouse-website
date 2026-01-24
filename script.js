document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById("searchInput");
  const productCards = document.querySelectorAll(".product-card");
  const catalogBtn = document.getElementById("catalog-btn");
  const categoryDropdown = document.getElementById("category-dropdown");
  const categoryItems = document.querySelectorAll(".category-item");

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

  if (catalogBtn && categoryDropdown) {
    catalogBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      categoryDropdown.classList.toggle("active");
    });

    document.addEventListener("click", (e) => {
      if (!catalogBtn.contains(e.target) && !categoryDropdown.contains(e.target)) {
        categoryDropdown.classList.remove("active");
      }
    });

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

  const brandSlider = document.querySelector('.brands-slider');
  const brandPrevBtn = document.querySelector('.brand-arrow.prev');
  const brandNextBtn = document.querySelector('.brand-arrow.next');
  const brandProgressBar = document.querySelector('.brands-progress .progress-bar');
  
  if (brandSlider && brandPrevBtn && brandNextBtn) {
    const scrollAmount = 200; 

    brandPrevBtn.addEventListener('click', () => {
      brandSlider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    brandNextBtn.addEventListener('click', () => {
      brandSlider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    brandSlider.addEventListener('scroll', updateProgressBar);
    
    updateProgressBar();
    
    function updateProgressBar() {
      const scrollLeft = brandSlider.scrollLeft;
      const scrollWidth = brandSlider.scrollWidth;
      const clientWidth = brandSlider.clientWidth;
      
      const maxScroll = scrollWidth - clientWidth;
      
      let percentage = (scrollLeft / maxScroll) * 100;
      
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;
      
      if (brandProgressBar) {
         brandProgressBar.style.width = `${Math.max(10, percentage)}%`;
      }
      
      if (brandProgressBar) {
        const maxLeft = 100 - 30; 
        const leftPos = (scrollLeft / maxScroll) * maxLeft;
        brandProgressBar.style.left = `${leftPos}%`;
      }
    }
  }
});

