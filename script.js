const searchInput = document.getElementById("searchInput");
const productCards = document.querySelectorAll(".product-card");



searchInput.addEventListener("input", filterProducts);

function filterProducts() {
  const searchValue = searchInput.value.toLowerCase().trim();

  productCards.forEach((product) => {
    const name = (product.dataset.name || "").toLowerCase();
    const matchName = name.includes(searchValue);

    product.style.display = matchName ? "" : "none";
  });
}
