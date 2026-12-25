"use strict";

// ==========================================
// NOVAMART ORDER HISTORY
// ==========================================

const HISTORY_ORDERS_KEY = "novamart-orders";

const historyList = document.getElementById("order-history-list");

const emptyOrders = document.getElementById("empty-orders");

const orderFilter = document.getElementById("order-filter");

const countMessage = document.getElementById("order-count-message");

// Format prices in Indian Rupees.

function formatHistoryPrice(amount) {


return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
}).format(Number(amount) || 0);


}

// Read the saved orders.

function getSavedOrders() {


try {

    const savedData = localStorage.getItem(HISTORY_ORDERS_KEY);

    if (!savedData) {
        return [];
    }

    const orders = JSON.parse(savedData);

    if (!Array.isArray(orders)) {
        return [];
    }

    return orders.filter(order =>
        order &&
        typeof order === "object" &&
        order.orderId
    );

} catch (error) {

    console.error("Could not load order history:", error);

    return [];

}


}

// Convert a date into a readable format.

function formatOrderDate(dateValue) {


if (!dateValue) {
    return "Date unavailable";
}

const date = new Date(dateValue);

if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
}

return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
});


}

// Create an HTML element safely.

function createHistoryElement(tag, className, text) {


const element = document.createElement(tag);

if (className) {
    element.className = className;
}

if (text !== undefined && text !== null) {
    element.textContent = String(text);
}

return element;


}

// Display the summary cards.

function renderOrderStatistics(orders) {


const totalOrders = orders.length;

const totalValue = orders.reduce((sum, order) => {

    return sum + (Number(order.totalAmount) || 0);

}, 0);


document.getElementById("total-orders").textContent =
    totalOrders;


document.getElementById("total-order-value").textContent =
    formatHistoryPrice(totalValue);


}

// Build a single order card.

function createOrderCard(order) {


const card = createHistoryElement(
    "article",
    "history-order-card"
);


// Order header.

const header = createHistoryElement(
    "div",
    "history-order-header"
);

const orderInformation = createHistoryElement(
    "div",
    "history-order-information"
);

const orderTitle = createHistoryElement(
    "h3",
    "",
    `Order #${order.orderId}`
);

const orderDate = createHistoryElement(
    "p",
    "",
    `Placed on ${formatOrderDate(order.date || order.createdAt)}`
);

orderInformation.append(orderTitle, orderDate);


const status = createHistoryElement(
    "span",
    "history-order-status",
    order.status || "Order Placed"
);

header.append(orderInformation, status);


// Purchased products.

const itemsContainer = createHistoryElement(
    "div",
    "history-order-items"
);

const items = Array.isArray(order.items) ? order.items : [];


if (items.length === 0) {

    const emptyItem = createHistoryElement(
        "p",
        "history-item",
        "Product details unavailable"
    );

    itemsContainer.appendChild(emptyItem);

} else {

    items.forEach(item => {

        const itemRow = createHistoryElement(
            "div",
            "history-item"
        );

        const itemName = createHistoryElement(
            "span",
            "history-item-name",
            item.name || item.title || "Product"
        );

        const quantity = Number(item.quantity) || 1;

        const itemQuantity = createHistoryElement(
            "span",
            "history-item-quantity",
            `Qty: ${quantity}`
        );

        const itemPrice = createHistoryElement(
            "strong",
            "history-item-price",
            formatHistoryPrice(
                item.lineTotal ??
                ((Number(item.price) || 0) * quantity)
            )
        );

        itemRow.append(
            itemName,
            itemQuantity,
            itemPrice
        );

        itemsContainer.appendChild(itemRow);

    });

}


// Order footer.

const footer = createHistoryElement(
    "div",
    "history-order-footer"
);

const totalLabel = createHistoryElement(
    "span",
    "",
    "Order Total"
);

const totalPrice = createHistoryElement(
    "strong",
    "history-order-total",
    formatHistoryPrice(order.totalAmount)
);

footer.append(totalLabel, totalPrice);


// Combine the card.

card.append(header, itemsContainer, footer);

return card;


}

// Filter the orders.

function getFilteredOrders(orders) {


const selectedFilter = orderFilter.value;

if (selectedFilter === "all") {
    return orders;
}

if (selectedFilter === "recent") {

    const now = Date.now();

    const thirtyDays = 30 * 24 * 60 * 60 * 1000;

    return orders.filter(order => {

        const date = new Date(
            order.date || order.createdAt
        ).getTime();

        return (
            !Number.isNaN(date) &&
            date <= now &&
            now - date <= thirtyDays
        );

    });

}

return orders;


}

// Display the order history.

function renderOrderHistory() {


const allOrders = getSavedOrders();

// Newest orders appear first.

allOrders.sort((a, b) => {

    const dateA = new Date(
        a.date || a.createdAt || 0
    ).getTime();

    const dateB = new Date(
        b.date || b.createdAt || 0
    ).getTime();

    return dateB - dateA;

});


renderOrderStatistics(allOrders);


const filteredOrders = getFilteredOrders(allOrders);


historyList.replaceChildren();


countMessage.textContent =
    `${filteredOrders.length} order(s) found`;


if (filteredOrders.length === 0) {

    emptyOrders.hidden = false;

    historyList.hidden = true;


    document.getElementById("empty-orders-message").textContent =
        allOrders.length === 0
            ? "You haven't placed any orders yet. Explore our products and find something you love!"
            : "No orders match this filter. Try viewing all orders.";

    return;

}


emptyOrders.hidden = true;

historyList.hidden = false;


filteredOrders.forEach(order => {

    historyList.appendChild(
        createOrderCard(order)
    );

});


}

// Update history when the filter changes.

orderFilter.addEventListener("change", renderOrderHistory);

// Refresh history when returning to this page.

window.addEventListener("pageshow", renderOrderHistory);

// Initial page render.

renderOrderHistory();
