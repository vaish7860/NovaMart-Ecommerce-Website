"use strict";

// ========================================
// NOVAMART - HOMEPAGE FUNCTIONALITY
// ========================================

// 1. DARK MODE

const themeToggle = document.getElementById("theme-toggle");

function applySavedTheme() {
const savedTheme = localStorage.getItem("novamart-theme");
const isDark = savedTheme === "dark";


document.body.classList.toggle("dark-mode", isDark);

if (themeToggle) {
    themeToggle.textContent = isDark ? "☀️" : "🌙";
}


}

applySavedTheme();

if (themeToggle) {
themeToggle.addEventListener("click", () => {
const isDark = document.body.classList.toggle("dark-mode");


    localStorage.setItem(
        "novamart-theme",
        isDark ? "dark" : "light"
    );

    themeToggle.textContent = isDark ? "☀️" : "🌙";
});


}

// 2. SHOPPING CART

function getCart() {
try {
const cart = JSON.parse(
localStorage.getItem("novamart-cart") || "[]"
);


    return Array.isArray(cart) ? cart : [];
} catch (error) {
    return [];
}


}

function updateCartCount() {
const cartCount = document.getElementById("cart-count");


if (!cartCount) {
    return;
}

const totalItems = getCart().reduce((total, item) => {
    const quantity = Number(item.quantity);

    return total + (
        Number.isInteger(quantity) && quantity > 0
            ? quantity
            : 0
    );
}, 0);

cartCount.textContent = totalItems;


}

updateCartCount();

// 3. PRODUCT PRICE FORMATTING

function formatPrice(price) {
return new Intl.NumberFormat("en-IN", {
style: "currency",
currency: "INR",
maximumFractionDigits: 0
}).format(price);
}

// 4. DISPLAY FEATURED PRODUCTS

function displayFeaturedProducts() {
const productContainer = document.getElementById(
"featured-products"
);


if (!productContainer || typeof products === "undefined") {
    return;
}

const featuredProducts = products.slice(0, 8);

productContainer.innerHTML = featuredProducts.map(product => `
    <article class="product-card">

        <a href="product-details.html?id=${product.id}"
           aria-label="View ${product.name} details">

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
                        ${formatPrice(product.price)}
                    </span>

                    <span class="original-price">
                        ${formatPrice(product.originalPrice)}
                    </span>
                </div>

                <button
                    class="add-to-cart-button"
                    type="button"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

            </div>

        </div>

    </article>
`).join("");


}

displayFeaturedProducts();

// 5. ADD PRODUCTS TO CART

document.addEventListener("click", event => {
const button = event.target.closest(".add-to-cart-button");


if (!button) {
    return;
}

const productId = Number(button.dataset.productId);

const product = products.find(item => item.id === productId);

if (!product) {
    return;
}

const cart = getCart();

const existingItem = cart.find(
    item => Number(item.productId) === productId
);

if (existingItem) {
    existingItem.quantity += 1;
} else {
    cart.push({
        productId: productId,
        quantity: 1
    });
}

localStorage.setItem("novamart-cart", JSON.stringify(cart));

updateCartCount();

const originalText = button.textContent;

button.textContent = "✓ Added!";

setTimeout(() => {
    button.textContent = originalText;
}, 1200);


});

// 6. PRODUCT SEARCH

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

if (searchForm && searchInput) {
searchForm.addEventListener("submit", event => {
event.preventDefault();


    const searchTerm = searchInput.value.trim();

    const targetURL = new URL(
        "products.html",
        window.location.href
    );

    if (searchTerm) {
        targetURL.searchParams.set("search", searchTerm);
    }

    window.location.href = targetURL.href;
});


}


/* NOVAMART - WISHLIST FUNCTIONALITY */

const NOVAMART_WISHLIST_KEY = "novamart-wishlist";

function getNovaMartWishlist() {
try {
const saved = JSON.parse(
localStorage.getItem(NOVAMART_WISHLIST_KEY) || "[]"
);


    return Array.isArray(saved) ? saved : [];
} catch (error) {
    return [];
}


}

function updateWishlistButtons() {
const savedIds = getNovaMartWishlist().map(String);


document.querySelectorAll(".wishlist-toggle-button").forEach(button => {
    const isSaved = savedIds.includes(button.dataset.wishlistId);

    button.textContent = isSaved ? "♥" : "♡";
    button.classList.toggle("is-wishlisted", isSaved);
    button.setAttribute(
        "aria-label",
        isSaved ? "Remove from wishlist" : "Add to wishlist"
    );
    button.title = isSaved ? "Remove from Wishlist" : "Add to Wishlist";
});


}

document.addEventListener("click", event => {
const button = event.target.closest(".wishlist-toggle-button");


if (!button) return;

const productId = button.dataset.wishlistId;
const wishlist = getNovaMartWishlist().map(String);
const index = wishlist.indexOf(productId);

if (index >= 0) {
    wishlist.splice(index, 1);
} else {
    wishlist.push(productId);
}

localStorage.setItem(
    NOVAMART_WISHLIST_KEY,
    JSON.stringify(wishlist)
);

updateWishlistButtons();


});

document.addEventListener("DOMContentLoaded", updateWishlistButtons);

updateWishlistButtons();
