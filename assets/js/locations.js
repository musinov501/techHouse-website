document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector(".loc-search input");
    const storeCards = document.querySelectorAll(".store-card");
    const cityButtons = document.querySelectorAll(".loc-tag");

    // Initial filter state
    let activeCity = "All Stores";
    
    // Add click event to city buttons
    cityButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            // Remove active class from all
            cityButtons.forEach(b => b.classList.remove("active"));
            // Add active to clicked
            btn.classList.add("active");
            activeCity = btn.textContent.trim();
            filterLocations();
        });
    });

    // Add input event to search box
    if (searchInput) {
        searchInput.addEventListener("input", filterLocations);
    }

    function filterLocations() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

        storeCards.forEach(card => {
            // Helper to get text safely
            const getText = (selector) => {
                const el = card.querySelector(selector);
                return el ? el.textContent.toLowerCase() : "";
            };

            const storeName = getText(".store-name");
            // The address is usually the first info-row span, or we can look for specific one
            // In the HTML: <div class="info-row"><i class="fa-solid fa-location-dot loc-icon"></i><span>Address</span></div>
            // We can grab all text content of the card to be safe for search
            const fullText = card.textContent.toLowerCase();

            const matchesSearch = fullText.includes(query);
            
            let matchesCity = true;
            if (activeCity !== "All Stores") {
                // Simple text check for city existence in the card content
                // This assumes the city name appears in the address or description
                matchesCity = fullText.includes(activeCity.toLowerCase());
            }

            if (matchesSearch && matchesCity) {
                card.style.display = ""; // Revert to default (likely block or flex)
            } else {
                card.style.display = "none";
            }
        });
    }
});
