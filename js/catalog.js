// "use strict";

// ========================================
// NOVAMART - PRODUCT CATALOG
// Search, filters, sorting and cart
// ========================================

const catalogGrid = document.getElementById("catalog-grid");
const productCount = document.getElementById("product-count");

const minPriceInput = document.getElementById("min-price");
const maxPriceInput = document.getElementById("max-price");

const ratingFilter = document.getElementById("rating-filter");
const stockFilter = document.getElementById("stock-filter");
const sortFilter = document.getElementById("sort-filter");

const clearFiltersButton = document.getElementById("clear-filters");

const categoryCheckboxes = document.querySelectorAll(
'input[name="category"]'
);

// 1. FORMAT PRICES

function formatCatalogPrice(price) {
return new Intl.NumberFormat("en-IN", {
style: "currency",
currency: "INR",
maximumFractionDigits: 0
}).format(price);
}

// 2. GET SEARCH TERM FROM URL

// 2. GET SEARCH TERM FROM URL

const catalogURL = new URLSearchParams(window.location.search);

const initialSearch = catalogURL.get("search") || "";

const catalogSearchInput = document.getElementById("search-input");

if (catalogSearchInput) {
    catalogSearchInput.value = initialSearch;
}

// 3. SELECT CATEGORY FROM URL

const initialCategory = catalogURL.get("category");

if (initialCategory) {
categoryCheckboxes.forEach(checkbox => {
checkbox.checked = checkbox.value === initialCategory;
});
}

// 4. DISPLAY PRODUCTS

function renderCatalogProducts(productList) {


if (!catalogGrid || !productCount) {
    return;
}

productCount.textContent =
    `${productList.length} product${productList.length === 1 ? "" : "s"} found`;

if (productList.length === 0) {

    catalogGrid.innerHTML = `
        <div class="empty-products">
            <span>🔎</span>
            <h3>No products found</h3>
            <p>Try changing your search or filters.</p>
        </div>
    `;

    return;
}

catalogGrid.innerHTML = productList.map(product => `

    <article class="product-card">

        <a
            href="product-details.html?id=${product.id}"
            aria-label="View ${product.name} details"
        >

            <img
                class="product-image"
                src="${product.image}"
                alt="${product.name}"
                loading="lazy"
            >

        </a>

        <div class="product-info">

            <p class="product-category">
                ${product.category}
            </p>

            <h3 class="product-name">
                ${product.name}
            </h3>

            <p class="product-description">
                ${product.description}
            </p>

            <p class="product-rating">
                ★ ${product.rating} (${product.reviews} reviews)
            </p>

<div class="product-bottom">


<div>
    <span class="product-price">
        ${formatCatalogPrice(product.price)}
    </span>

    <span class="original-price">
        ${formatCatalogPrice(product.originalPrice)}
    </span>
</div>

<div class="product-actions">
    <button
        type="button"
        class="wishlist-toggle-button"
        data-wishlist-id="${product.id}"
        aria-label="Add ${product.name} to wishlist"
        title="Add to Wishlist"
    >
        ♡
    </button>

    <button
        type="button"
        class="add-to-cart-button"
        data-product-id="${product.id}"
    >
        Add to Cart
    </button>
</div>

</div>



        </div>

    </article>

`).join("");


}

// 5. FILTER AND SORT PRODUCTS

function filterAndSortProducts() {


if (typeof products === "undefined") {
    catalogGrid.innerHTML = `
        <p class="loading-message">
            Product data could not be loaded.
            Please refresh the page.
        </p>
    `;

    return;
}

const selectedCategories = Array.from(categoryCheckboxes)
    .filter(checkbox => checkbox.checked)
    .map(checkbox => checkbox.value);

const minPrice = minPriceInput.value === ""
    ? 0
    : Number(minPriceInput.value);

const maxPrice = maxPriceInput.value === ""
    ? Infinity
    : Number(maxPriceInput.value);

const minimumRating = Number(ratingFilter.value);

const onlyInStock = stockFilter.checked;

const searchTerm = catalogSearchInput
    ? catalogSearchInput.value.trim().toLowerCase()
    : "";

let filteredProducts = products.filter(product => {

    const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(product.category);

    const matchesPrice =
        product.price >= minPrice &&
        product.price <= maxPrice;

    const matchesRating =
        product.rating >= minimumRating;

    const matchesStock =
        !onlyInStock || product.inStock;

    const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm);

    return (
        matchesCategory &&
        matchesPrice &&
        matchesRating &&
        matchesStock &&
        matchesSearch
    );

});


// SORT PRODUCTS

switch (sortFilter.value) {

    case "price-low":
        filteredProducts.sort((a, b) => a.price - b.price);
        break;

    case "price-high":
        filteredProducts.sort((a, b) => b.price - a.price);
        break;

    case "rating":
        filteredProducts.sort((a, b) => b.rating - a.rating);
        break;

    case "name":
        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
        break;

    default:
        break;
}

renderCatalogProducts(filteredProducts);


}

// 6. CATEGORY FILTER EVENTS

categoryCheckboxes.forEach(checkbox => {


checkbox.addEventListener("change", filterAndSortProducts);


});

// 7. PRICE FILTER EVENTS

minPriceInput.addEventListener("input", filterAndSortProducts);
maxPriceInput.addEventListener("input", filterAndSortProducts);

// 8. RATING AND STOCK FILTER EVENTS

ratingFilter.addEventListener("change", filterAndSortProducts);
stockFilter.addEventListener("change", filterAndSortProducts);

// 9. SORTING EVENTS

sortFilter.addEventListener("change", filterAndSortProducts);

// 10. CLEAR ALL FILTERS

clearFiltersButton.addEventListener("click", () => {


categoryCheckboxes.forEach(checkbox => {
    checkbox.checked = false;
});

minPriceInput.value = "0";
maxPriceInput.value = "5000";

ratingFilter.value = "0";
stockFilter.checked = false;
sortFilter.value = "default";

if (catalogSearchInput) {
    catalogSearchInput.value = "";
}

window.history.replaceState(
    {},
    "",
    window.location.pathname
);

filterAndSortProducts();


});

// 11. LIVE SEARCH

if (catalogSearchInput) {
    catalogSearchInput.addEventListener(
        "input",
        filterAndSortProducts
    );
}

// 12. INITIAL RENDER

filterAndSortProducts();
