"use strict";

// ========================================
// NOVAMART SHOPPING CART
// ========================================

const CART_STORAGE_KEY = "novamart-cart";

const cartItemsContainer = document.getElementById(
"cart-items-container"
);

const cartSubtotalElement = document.getElementById(
"cart-subtotal"
);

const cartDiscountElement = document.getElementById(
"cart-discount"
);

const cartDeliveryElement = document.getElementById(
"cart-delivery"
);

const cartTotalElement = document.getElementById(
"cart-total"
);

const cartItemsCountElement = document.getElementById(
"cart-items-count"
);

const deliveryNoteElement = document.getElementById(
"delivery-note"
);

const checkoutButton = document.getElementById(
"checkout-button"
);

// 1. FORMAT PRICE

function formatCartPrice(amount) {
return new Intl.NumberFormat("en-IN", {
style: "currency",
currency: "INR",
maximumFractionDigits: 0
}).format(amount);
}

// 2. READ CART FROM LOCAL STORAGE

function getCartItems() {


try {

    const savedCart = JSON.parse(
        localStorage.getItem(CART_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(savedCart)) {
        return [];
    }

    return savedCart.filter(item =>
        item &&
        item.productId !== undefined &&
        Number.isFinite(Number(item.quantity)) &&
        Number(item.quantity) > 0
    );

} catch (error) {

    console.error("Unable to read shopping cart:", error);

    return [];

}


}

// 3. SAVE CART

function saveCartItems(cart) {


localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify(cart)
);

if (typeof updateCartCount === "function") {
    updateCartCount();
}


}

// 4. FIND PRODUCT INFORMATION

function getProductForCartItem(cartItem) {


return products.find(product =>
    String(product.id) === String(cartItem.productId)
);


}

// 5. CALCULATE ITEM COUNT

function getTotalCartQuantity(cart) {


return cart.reduce((total, item) => {
    return total + Number(item.quantity);
}, 0);


}

// 6. DISPLAY CART

function renderCart() {


const cart = getCartItems();

const validItems = cart.filter(item =>
    getProductForCartItem(item)
);

// Remove invalid product references, if any.

if (validItems.length !== cart.length) {
    saveCartItems(validItems);
}

if (validItems.length === 0) {

    cartItemsContainer.innerHTML = `

        <div class="empty-cart">

            <div class="empty-cart-icon">🛒</div>

            <h2>Your cart is empty</h2>

            <p>
                Looks like you haven't added anything to your cart yet.
            </p>

            <a href="products.html" class="checkout-button">
                Explore Products
            </a>

        </div>

    `;

    cartSubtotalElement.textContent = formatCartPrice(0);
    cartDiscountElement.textContent = "− " + formatCartPrice(0);
    cartDeliveryElement.textContent = "FREE";
    cartTotalElement.textContent = formatCartPrice(0);

    cartItemsCountElement.textContent = "0 items";

    deliveryNoteElement.textContent =
        "Add products to start shopping.";

    checkoutButton.disabled = true;

    return;
}


// Render each cart item.

cartItemsContainer.innerHTML = validItems.map(item => {

    const product = getProductForCartItem(item);

    const quantity = Number(item.quantity);

    const originalPrice = Number(
        product.originalPrice || product.price
    );

    const currentPrice = Number(product.price);

    return `

        <article class="cart-item" data-product-id="${product.id}">

            <a
                href="product-details.html?id=${product.id}"
                class="cart-item-image-link"
            >

                <img
                    class="cart-item-image"
                    src="${product.image}"
                    alt="${product.name}"
                >

            </a>


            <div class="cart-item-details">

                <p class="cart-item-category">
                    ${product.category}
                </p>

                <a
                    href="product-details.html?id=${product.id}"
                    class="cart-item-name"
                >
                    ${product.name}
                </a>

                <p class="cart-item-brand">
                    ${product.brand || ""}
                </p>

                <div class="cart-item-price">

                    <strong>
                        ${formatCartPrice(currentPrice)}
                    </strong>

                    ${originalPrice > currentPrice ? `
                        <span class="cart-item-original-price">
                            ${formatCartPrice(originalPrice)}
                        </span>
                    ` : ""}

                </div>


                <div class="cart-item-controls">

                    <div class="cart-quantity-control">

                        <button
                            type="button"
                            data-action="decrease"
                            data-id="${product.id}"
                            aria-label="Decrease quantity"
                        >
                            −
                        </button>

                        <span>${quantity}</span>

                        <button
                            type="button"
                            data-action="increase"
                            data-id="${product.id}"
                            aria-label="Increase quantity"
                            ${quantity >= 99 ? "disabled" : ""}
                        >
                            +
                        </button>

                    </div>

                    <button
                        type="button"
                        class="remove-cart-item"
                        data-action="remove"
                        data-id="${product.id}"
                    >
                        Remove
                    </button>

                </div>

            </div>


            <div class="cart-item-line-total">

                <span>Item Total</span>

                <strong>
                    ${formatCartPrice(currentPrice * quantity)}
                </strong>

            </div>

        </article>

    `;

}).join("");


// Calculate subtotal and discounts.

let subtotal = 0;
let discount = 0;

validItems.forEach(item => {

    const product = getProductForCartItem(item);

    const quantity = Number(item.quantity);

    const currentPrice = Number(product.price);

    const originalPrice = Number(
        product.originalPrice || product.price
    );

    subtotal += currentPrice * quantity;

    discount += Math.max(
        0,
        originalPrice - currentPrice
    ) * quantity;

});


// Free delivery for orders of ₹999 or more.

const deliveryCharge = subtotal === 0 || subtotal >= 999
    ? 0
    : 49;

const total = subtotal + deliveryCharge;


// Update price summary.

cartSubtotalElement.textContent =
    formatCartPrice(subtotal);

cartDiscountElement.textContent =
    "− " + formatCartPrice(discount);

cartDeliveryElement.textContent =
    deliveryCharge === 0
        ? "FREE"
        : formatCartPrice(deliveryCharge);

cartTotalElement.textContent =
    formatCartPrice(total);


// Update item count.

const totalQuantity = getTotalCartQuantity(validItems);

cartItemsCountElement.textContent =
    `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`;


// Update delivery message.

if (subtotal >= 999) {

    deliveryNoteElement.textContent =
        "🎉 Your order qualifies for free delivery!";

} else {

    deliveryNoteElement.textContent =
        `Add ${formatCartPrice(999 - subtotal)} more to qualify for free delivery.`;

}


checkoutButton.disabled = false;


}

// 7. HANDLE QUANTITY AND REMOVE BUTTONS

cartItemsContainer.addEventListener("click", event => {


const button = event.target.closest("button[data-action]");

if (!button) {
    return;
}

const productId = button.dataset.id;

const action = button.dataset.action;

const cart = getCartItems();

const item = cart.find(cartItem =>
    String(cartItem.productId) === String(productId)
);

if (!item) {
    return;
}


if (action === "increase") {

    if (Number(item.quantity) < 99) {
        item.quantity = Number(item.quantity) + 1;
    }

} else if (action === "decrease") {

    item.quantity = Number(item.quantity) - 1;

    if (item.quantity <= 0) {

        const updatedCart = cart.filter(cartItem =>
            String(cartItem.productId) !== String(productId)
        );

        saveCartItems(updatedCart);

        renderCart();

        return;

    }

} else if (action === "remove") {

    const updatedCart = cart.filter(cartItem =>
        String(cartItem.productId) !== String(productId)
    );

    saveCartItems(updatedCart);

    renderCart();

    return;

}


saveCartItems(cart);

renderCart();


});

/* 8. CHECKOUT BUTTON */

checkoutButton.addEventListener("click", () => {


const cart = getCartItems();

if (cart.length === 0) {
    alert("Your cart is empty. Please add a product first.");
    return;
}

window.location.href = "checkout.html";


});


// 9. INITIALIZE CART

if (typeof products !== "undefined") {


renderCart();


} else {


cartItemsContainer.innerHTML = `
    <p class="loading-message">
        Product data could not be loaded.
        Please refresh the page.
    </p>
`;


}
