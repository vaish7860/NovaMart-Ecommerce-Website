"use strict";

// ========================================
// NOVAMART ORDER CONFIRMATION
// ========================================

const LAST_ORDER_KEY = "novamart-last-order";

const orderNumberElement = document.getElementById("order-number");

const orderErrorElement = document.getElementById("order-error");

const orderContentElement = document.getElementById("order-content");

const copyOrderButton = document.getElementById("copy-order-button");

const printOrderButton = document.getElementById("print-order-button");

let currentOrder = null;

// 1. FORMAT CURRENCY

function formatOrderPrice(amount) {


return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
}).format(amount);


}

// 2. SAFELY DISPLAY TEXT

function setOrderText(elementId, value) {


const element = document.getElementById(elementId);

if (element) {
    element.textContent = value ?? "—";
}


}

// 3. LOAD THE SAVED ORDER

function getLastOrder() {


try {

    const savedOrder = localStorage.getItem(LAST_ORDER_KEY);

    if (!savedOrder) {
        return null;
    }

    const order = JSON.parse(savedOrder);

    if (
        !order ||
        typeof order !== "object" ||
        !order.orderId ||
        !Array.isArray(order.items) ||
        !order.customer
    ) {
        return null;
    }

    return order;

} catch (error) {

    console.error("Unable to load the order:", error);

    return null;

}


}

// 4. DISPLAY ORDER ITEMS

function renderConfirmedItems(order) {


const itemsContainer = document.getElementById(
    "confirmed-order-items"
);

itemsContainer.replaceChildren();

order.items.forEach(item => {

    const row = document.createElement("div");

    row.className = "confirmed-order-item";


    const details = document.createElement("div");

    details.className = "confirmed-item-details";


    const name = document.createElement("strong");

    name.textContent = item.name || "Product";


    const quantity = document.createElement("span");

    quantity.textContent =
        `Quantity: ${Number(item.quantity) || 1}`;


    const price = document.createElement("strong");

    price.className = "confirmed-item-price";

    price.textContent = formatOrderPrice(
        Number(item.lineTotal) || 0
    );


    details.append(name, quantity);

    row.append(details, price);

    itemsContainer.appendChild(row);

});


}

// 5. DISPLAY CUSTOMER INFORMATION

function renderCustomerInformation(customer) {


setOrderText("confirmed-name", customer.name);

setOrderText("confirmed-email", customer.email);

setOrderText("confirmed-phone", customer.phone);


const addressParts = [
    customer.address,
    customer.city,
    customer.state,
    customer.pincode
].filter(Boolean);


setOrderText(
    "confirmed-address",
    addressParts.join(", ")
);


}

// 6. DISPLAY THE COMPLETE ORDER

function renderOrderConfirmation(order) {


currentOrder = order;

const paymentLabels = {
    COD: "Cash on Delivery",
    UPI: "UPI",
    Card: "Credit / Debit Card"
};


// Order identification.

setOrderText("order-number", order.orderId);


// Order items.

renderConfirmedItems(order);


// Price summary.

setOrderText(
    "confirmed-subtotal",
    formatOrderPrice(Number(order.subtotal) || 0)
);


const deliveryCharge = Number(order.deliveryCharge) || 0;


setOrderText(
    "confirmed-delivery",
    deliveryCharge === 0
        ? "FREE"
        : formatOrderPrice(deliveryCharge)
);


setOrderText(
    "confirmed-total",
    formatOrderPrice(Number(order.totalAmount) || 0)
);


// Customer details.

renderCustomerInformation(order.customer);


// Payment information.

setOrderText(
    "confirmed-payment",
    paymentLabels[order.paymentMethod] || "Other"
);


setOrderText(
    "confirmed-payment-status",
    order.paymentStatus || "Demo order"
);


// Clarify the simulated nature of the order.

if (order.paymentMethod === "COD") {

    setOrderText(
        "success-message",
        "Your demo order has been recorded. Payment has not been collected."
    );

} else {

    setOrderText(
        "success-message",
        "Your demo order has been recorded. No real payment was processed."
    );

}


}

// 7. COPY ORDER NUMBER

copyOrderButton.addEventListener("click", async () => {


if (!currentOrder) {
    return;
}

try {

    await navigator.clipboard.writeText(
        currentOrder.orderId
    );

    copyOrderButton.textContent = "Copied! ✓";

} catch (error) {

    // Fallback for browsers where clipboard access is unavailable.

    window.prompt(
        "Copy your order number:",
        currentOrder.orderId
    );

}


});

// 8. PRINT ORDER SUMMARY

printOrderButton.addEventListener("click", () => {


if (currentOrder) {
    window.print();
}


});

// 9. INITIALIZE PAGE

currentOrder = getLastOrder();

if (currentOrder) {


orderErrorElement.hidden = true;

orderContentElement.hidden = false;

renderOrderConfirmation(currentOrder);


} else {


orderErrorElement.hidden = false;

orderContentElement.hidden = true;

document.querySelector(".success-hero").hidden = true;


}
