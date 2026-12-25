"use strict";

// ========================================
// NOVAMART CHECKOUT
// ========================================

const CHECKOUT_CART_KEY = "novamart-cart";
const CHECKOUT_ORDERS_KEY = "novamart-orders";

const checkoutForm = document.getElementById("checkout-form");

const checkoutItemsElement = document.getElementById("checkout-items");

const checkoutSubtotalElement = document.getElementById("checkout-subtotal");

const checkoutDeliveryElement = document.getElementById("checkout-delivery");

const checkoutTotalElement = document.getElementById("checkout-total");

const placeOrderButton = document.getElementById("place-order-button");

const checkoutMessage = document.getElementById("checkout-message");

let checkoutProducts = [];

let checkoutSubtotal = 0;

let checkoutDelivery = 0;

let checkoutTotal = 0;

// 1. FORMAT CURRENCY

function formatCheckoutPrice(amount) {


return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
}).format(amount);


}

// 2. READ THE CART

function readCheckoutCart() {


try {

    const cart = JSON.parse(
        localStorage.getItem(CHECKOUT_CART_KEY) || "[]"
    );

    return Array.isArray(cart) ? cart : [];

} catch (error) {

    console.error("Could not read the shopping cart:", error);

    return [];

}


}

// 3. READ SAVED ORDERS

function readSavedOrders() {


try {

    const orders = JSON.parse(
        localStorage.getItem(CHECKOUT_ORDERS_KEY) || "[]"
    );

    return Array.isArray(orders) ? orders : [];

} catch (error) {

    console.error("Could not read saved orders:", error);

    return [];

}


}

// 4. DISPLAY MESSAGES

function showCheckoutMessage(message, type = "error") {


checkoutMessage.textContent = message;

checkoutMessage.className = `checkout-alert ${type}`;

checkoutMessage.scrollIntoView({
    behavior: "smooth",
    block: "center"
});


}

// 5. RENDER THE ORDER SUMMARY

function renderCheckoutSummary() {


const cart = readCheckoutCart();

checkoutProducts = cart.map(item => {

    const product = products.find(entry =>
        String(entry.id) === String(item.productId)
    );

    if (!product) {
        return null;
    }

    const quantity = Number(item.quantity);

    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
    ) {
        return null;
    }

    const price = Number(product.price);

    if (!Number.isFinite(price) || price < 0) {
        return null;
    }

    return {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: price,
        quantity: quantity,
        lineTotal: price * quantity
    };

}).filter(Boolean);


if (checkoutProducts.length === 0) {

    checkoutItemsElement.innerHTML = `
        <div class="checkout-empty">
            <span>🛒</span>
            <h3>Your cart is empty</h3>
            <p>Add some products before proceeding to checkout.</p>
            <a href="products.html" class="checkout-browse-link">
                Browse Products
            </a>
        </div>
    `;

    checkoutSubtotal = 0;
    checkoutDelivery = 0;
    checkoutTotal = 0;

    checkoutSubtotalElement.textContent =
        formatCheckoutPrice(0);

    checkoutDeliveryElement.textContent = "FREE";

    checkoutTotalElement.textContent =
        formatCheckoutPrice(0);

    placeOrderButton.disabled = true;

    return;

}


// Calculate the subtotal.

checkoutSubtotal = checkoutProducts.reduce(
    (sum, item) => sum + item.lineTotal,
    0
);


// Match the cart page's delivery policy.

checkoutDelivery =
    checkoutSubtotal >= 999 ? 0 : 49;


checkoutTotal = checkoutSubtotal + checkoutDelivery;


// Render product items.

checkoutItemsElement.innerHTML = checkoutProducts.map(item => `

    <div class="checkout-product">

        <div class="checkout-product-image">

            <img
                src="${item.image}"
                alt=""
            >

            <span class="checkout-product-quantity">
                ${item.quantity}
            </span>

        </div>

        <div class="checkout-product-details">

            <strong>${item.name}</strong>

            <span>
                ${formatCheckoutPrice(item.price)} × ${item.quantity}
            </span>

        </div>

        <strong class="checkout-product-total">
            ${formatCheckoutPrice(item.lineTotal)}
        </strong>

    </div>

`).join("");


// Update the price summary.

checkoutSubtotalElement.textContent =
    formatCheckoutPrice(checkoutSubtotal);

checkoutDeliveryElement.textContent =
    checkoutDelivery === 0
        ? "FREE"
        : formatCheckoutPrice(checkoutDelivery);

checkoutTotalElement.textContent =
    formatCheckoutPrice(checkoutTotal);

placeOrderButton.disabled = false;


}

// 6. VALIDATE THE FORM

function validateCheckoutForm() {


const name = document.getElementById("customer-name").value.trim();

const email = document.getElementById("customer-email").value.trim();

const phone = document.getElementById("customer-phone").value.trim();

const address = document.getElementById("address").value.trim();

const city = document.getElementById("city").value.trim();

const state = document.getElementById("state").value.trim();

const pincode = document.getElementById("pincode").value.trim();


if (name.length < 2) {
    return "Please enter your full name.";
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
}

if (!/^[6-9]\d{9}$/.test(phone)) {
    return "Please enter a valid 10-digit Indian mobile number.";
}

if (address.length < 5) {
    return "Please enter your complete delivery address.";
}

if (!city) {
    return "Please enter your city.";
}

if (!state) {
    return "Please enter your state.";
}

if (!/^\d{6}$/.test(pincode)) {
    return "Please enter a valid 6-digit PIN code.";
}

if (checkoutProducts.length === 0) {
    return "Your cart is empty. Add products before placing an order.";
}

return null;


}

// 7. PLACE THE ORDER

checkoutForm.addEventListener("submit", event => {


event.preventDefault();

checkoutMessage.textContent = "";

// Refresh cart data before accepting the order.

renderCheckoutSummary();


// Check whether the cart still contains products.

if (checkoutProducts.length === 0) {

    showCheckoutMessage(
        "Your cart is empty. Please add products first."
    );

    return;

}


// Validate customer details.

const validationError = validateCheckoutForm();

if (validationError) {

    showCheckoutMessage(validationError);

    checkoutForm.reportValidity();

    return;

}


// Collect delivery details.

const customer = {

    name: document.getElementById("customer-name").value.trim(),

    email: document.getElementById("customer-email").value.trim(),

    phone: document.getElementById("customer-phone").value.trim(),

    address: document.getElementById("address").value.trim(),

    city: document.getElementById("city").value.trim(),

    state: document.getElementById("state").value.trim(),

    pincode: document.getElementById("pincode").value.trim()

};


const selectedPayment = document.querySelector(
    'input[name="paymentMethod"]:checked'
);

const paymentMethod = selectedPayment
    ? selectedPayment.value
    : "COD";


// Generate a demo order number.

const orderId =
    "NVM" +
    Date.now().toString().slice(-10) +
    Math.floor(Math.random() * 90 + 10);


// Prepare the order.

const order = {

    orderId: orderId,

    orderDate: new Date().toISOString(),

    customer: customer,

    items: checkoutProducts.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        lineTotal: item.lineTotal
    })),

    subtotal: checkoutSubtotal,

    deliveryCharge: checkoutDelivery,

    totalAmount: checkoutTotal,

    paymentMethod: paymentMethod,

    paymentStatus: "Not processed — demo only",

    orderStatus: "Placed — simulated order"

};


// Save the order and clear the cart.

try {

    const existingOrders = readSavedOrders();

    localStorage.setItem(
        CHECKOUT_ORDERS_KEY,
        JSON.stringify([order, ...existingOrders])
    );

    localStorage.setItem(
        CHECKOUT_CART_KEY,
        JSON.stringify([])
    );

    // Save the last order for the confirmation page.

    localStorage.setItem(
        "novamart-last-order",
        JSON.stringify(order)
    );

} catch (error) {

    console.error("Could not save the order:", error);

    showCheckoutMessage(
        "Unable to save your order in browser storage. Please check available storage and try again."
    );

    return;

}


// Navigate to the confirmation page.

window.location.href = "order-success.html";


});

// 8. INITIALIZE CHECKOUT

if (typeof products !== "undefined" && Array.isArray(products)) {


renderCheckoutSummary();


} else {


checkoutItemsElement.textContent =
    "Unable to load products. Please refresh the page.";

placeOrderButton.disabled = true;


}
