document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector(".loc-search input");
    const storeCards = document.querySelectorAll(".store-card");
    const cityButtons = document.querySelectorAll(".loc-tag");

    let activeCity = "All Stores";
    
    cityButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            cityButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeCity = btn.textContent.trim();
            filterLocations();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", filterLocations);
    }

    function filterLocations() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

        storeCards.forEach(card => {
            const getText = (selector) => {
                const el = card.querySelector(selector);
                return el ? el.textContent.toLowerCase() : "";
            };

            const storeName = getText(".store-name");
            const fullText = card.textContent.toLowerCase();

            const matchesSearch = fullText.includes(query);
            
            let matchesCity = true;
            if (activeCity !== "All Stores") {
                matchesCity = fullText.includes(activeCity.toLowerCase());
            }

            if (matchesSearch && matchesCity) {
                card.style.display = ""; 
            } else {
                card.style.display = "none";
            }
        });
    }
});
