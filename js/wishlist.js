"use strict";

// ========================================
// NOVAMART WISHLIST
// ========================================

const WISHLIST_KEY = "novamart-wishlist";
const WISHLIST_CART_KEY = "novamart-cart";

const wishlistContainer = document.getElementById("wishlist-products");
const wishlistEmpty = document.getElementById("wishlist-empty");
const wishlistCount = document.getElementById("wishlist-count");

// Read wishlist IDs from localStorage.

function getWishlistIds() {


try {

    const saved = JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];

} catch (error) {

    console.error("Unable to read wishlist:", error);

    return [];

}


}

// Find the product dataset already loaded by the catalog.

function getWishlistProductData() {
return typeof products !== "undefined" && Array.isArray(products)
? products
: [];
}


// Format prices.

function wishlistFormatPrice(price) {


return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
}).format(Number(price) || 0);


}

// Create elements safely.

function wishlistElement(tag, className, text) {


const element = document.createElement(tag);

if (className) {
    element.className = className;
}

if (text !== undefined && text !== null) {
    element.textContent = String(text);
}

return element;


}

// Add a product to the existing cart.

function addWishlistProductToCart(product) {


try {

    const savedCart = JSON.parse(
        localStorage.getItem(WISHLIST_CART_KEY) || "[]"
    );

    if (!Array.isArray(savedCart)) {
        throw new Error("Cart data is invalid.");
    }

    const existingItem = savedCart.find(item =>
        String(item.productId ?? item.id) === String(product.id)
    );

    if (existingItem) {

        existingItem.quantity =
            (Number(existingItem.quantity) || 1) + 1;

    } else {

        savedCart.push({
            productId: product.id,
            quantity: 1,
            addedAt: new Date().toISOString()
        });

    }

    localStorage.setItem(
        WISHLIST_CART_KEY,
        JSON.stringify(savedCart)
    );

    alert("Product added to your cart!");

} catch (error) {

    console.error("Unable to update cart:", error);

    alert("Could not update your cart. Please check your browser storage.");

}


}

// Remove a product from the wishlist.

function removeWishlistProduct(productId) {


const updatedIds = getWishlistIds().filter(
    id => String(id) !== String(productId)
);

localStorage.setItem(
    WISHLIST_KEY,
    JSON.stringify(updatedIds)
);

renderWishlist();


}

// Create an individual product card.

function createWishlistCard(product) {


const card = wishlistElement("article", "wishlist-card");


const imageLink = wishlistElement("a", "wishlist-image-link");

imageLink.href =
    `product-details.html?id=${encodeURIComponent(product.id)}`;


const image = wishlistElement("img", "wishlist-product-image");

image.src =
    product.image ||
    (Array.isArray(product.images) ? product.images[0] : "") ||
    "https://placehold.co/300x220?text=NovaMart";

image.alt = product.name || product.title || "Product";

image.loading = "lazy";

image.onerror = function () {
    this.onerror = null;
    this.src = "https://placehold.co/300x220?text=Image+Unavailable";
};

imageLink.appendChild(image);


const details = wishlistElement("div", "wishlist-card-details");

const name = wishlistElement(
    "h3",
    "wishlist-product-name",
    product.name || product.title || "Product"
);


const price = wishlistElement(
    "p",
    "wishlist-product-price",
    wishlistFormatPrice(product.price)
);


const actions = wishlistElement("div", "wishlist-card-actions");


const cartButton = wishlistElement(
    "button",
    "wishlist-cart-button",
    "🛒 Add to Cart"
);

cartButton.type = "button";

cartButton.addEventListener("click", () => {

    addWishlistProductToCart(product);

});


const removeButton = wishlistElement(
    "button",
    "wishlist-remove-button",
    "♡ Remove"
);

removeButton.type = "button";

removeButton.addEventListener("click", () => {

    removeWishlistProduct(product.id);

});


actions.append(cartButton, removeButton);

details.append(name, price, actions);

card.append(imageLink, details);

return card;


}

// Render wishlist products.

function renderWishlist() {


const ids = getWishlistIds();

const products = getWishlistProductData();


wishlistContainer.replaceChildren();


// Show a useful message if the product dataset isn't available.

if (products.length === 0 && ids.length > 0) {

    wishlistEmpty.hidden = false;

    wishlistEmpty.querySelector("h2").textContent =
        "Your saved products are not available";

    wishlistEmpty.querySelector("p").textContent =
        "The wishlist IDs were found, but the product dataset could not be loaded. We need to connect this page to your existing product data.";

    wishlistCount.textContent = `${ids.length} saved`;

    return;

}


const savedProducts = ids
    .map(id => products.find(product =>
        String(product.id) === String(id)
    ))
    .filter(Boolean);


wishlistCount.textContent =
    `${savedProducts.length} product${savedProducts.length === 1 ? "" : "s"}`;


if (savedProducts.length === 0) {

    wishlistEmpty.hidden = false;

    wishlistEmpty.querySelector("h2").textContent =
        "Your wishlist is waiting!";

    wishlistEmpty.querySelector("p").textContent =
        "You haven't saved any products yet. Explore NovaMart and add your favorite items.";

    return;

}


wishlistEmpty.hidden = true;


savedProducts.forEach(product => {

    wishlistContainer.appendChild(
        createWishlistCard(product)
    );

});


}

// Initialize the wishlist.

renderWishlist();
