"use strict";

// ========================================
// NOVAMART - PRODUCT DETAILS FUNCTIONALITY
// ========================================

const detailsContainer = document.getElementById(
"product-details-container"
);

const relatedProductsGrid = document.getElementById(
"related-products-grid"
);

const breadcrumbProduct = document.getElementById(
"breadcrumb-product"
);

// 1. FORMAT PRICE

function formatDetailsPrice(price) {
return new Intl.NumberFormat("en-IN", {
style: "currency",
currency: "INR",
maximumFractionDigits: 0
}).format(price);
}

// 2. GET PRODUCT ID FROM URL

const detailsParams = new URLSearchParams(
window.location.search
);

const selectedProductId = Number(
detailsParams.get("id")
);

// 3. FIND SELECTED PRODUCT

const selectedProduct = products.find(
product => product.id === selectedProductId
);

// 4. DISPLAY PRODUCT DETAILS

function displayProductDetails(product) {


if (!product) {

    detailsContainer.innerHTML = `
        <div class="product-not-found">

            <h2>Product Not Found</h2>

            <p>
                Sorry, we couldn't find the product you're looking for.
            </p>

            <a href="products.html" class="primary-button">
                Browse Products
            </a>

        </div>
    `;

    return;
}

document.title = `${product.name} | NovaMart`;

breadcrumbProduct.textContent = product.name;

const discount = product.originalPrice > product.price
    ? Math.round(
        ((product.originalPrice - product.price) /
        product.originalPrice) * 100
    )
    : 0;

detailsContainer.innerHTML = `

    <div class="product-details-image">

        <img
            src="${product.image}"
            alt="${product.name}"
            id="main-product-image"
        >

        ${discount > 0 ? `
            <span class="details-discount-badge">
                ${discount}% OFF
            </span>
        ` : ""}

    </div>


    <div class="product-details-info">

        <p class="details-category">
            ${product.category}
        </p>

        <p class="details-brand">
            Brand: ${product.brand}
        </p>

        <h1>${product.name}</h1>

        <div class="details-rating">

            <span>★ ${product.rating}</span>

            <span>
                ${product.reviews} customer reviews
            </span>

        </div>


        <div class="details-price-section">

            <span class="details-current-price">
                ${formatDetailsPrice(product.price)}
            </span>

            ${product.originalPrice > product.price ? `
                <span class="details-original-price">
                    ${formatDetailsPrice(product.originalPrice)}
                </span>
            ` : ""}

        </div>


        ${discount > 0 ? `
            <p class="details-savings">
                You save ${formatDetailsPrice(
                    product.originalPrice - product.price
                )} (${discount}% off)
            </p>
        ` : ""}


        <p class="details-stock ${
            product.inStock ? "in-stock" : "out-of-stock"
        }">

            ${product.inStock
                ? "✓ In Stock - Ready to ship"
                : "Currently out of stock"}

        </p>


        <div class="details-description">

            <h3>Product Description</h3>

            <p>${product.description}</p>

        </div>


        <div class="details-quantity">

            <label for="product-quantity">
                Quantity:
            </label>

            <div class="quantity-control">

                <button
                    type="button"
                    id="decrease-quantity"
                    aria-label="Decrease quantity"
                >
                    −
                </button>

                <input
                    type="number"
                    id="product-quantity"
                    value="1"
                    min="1"
                    max="99"
                    readonly
                >

                <button
                    type="button"
                    id="increase-quantity"
                    aria-label="Increase quantity"
                >
                    +
                </button>

            </div>

        </div>


        <div class="details-actions">

            <button
                type="button"
                id="details-add-to-cart"
                class="add-to-cart-button details-add-button"
                ${product.inStock ? "" : "disabled"}
            >

                ${product.inStock
                    ? "🛒 Add to Cart"
                    : "Out of Stock"}

            </button>

            <a href="products.html" class="continue-shopping">
                ← Continue Shopping
            </a>

        </div>


        <div class="details-benefits">

            <div>
                <span>🚚</span>
                <p>Convenient Delivery</p>
            </div>

            <div>
                <span>🔒</span>
                <p>Secure Shopping</p>
            </div>

            <div>
                <span>💜</span>
                <p>Customer Support</p>
            </div>

        </div>

    </div>

`;


// Quantity controls

const quantityInput = document.getElementById(
    "product-quantity"
);

document.getElementById("decrease-quantity")
    .addEventListener("click", () => {

        const currentQuantity = Number(quantityInput.value);

        if (currentQuantity > 1) {
            quantityInput.value = currentQuantity - 1;
        }

    });


document.getElementById("increase-quantity")
    .addEventListener("click", () => {

        const currentQuantity = Number(quantityInput.value);

        if (currentQuantity < 99) {
            quantityInput.value = currentQuantity + 1;
        }

    });


// Add selected quantity to cart

const addButton = document.getElementById(
    "details-add-to-cart"
);

addButton.addEventListener("click", () => {

    const quantity = Number(quantityInput.value);

    let cart = [];

    try {

        const savedCart = JSON.parse(
            localStorage.getItem("novamart-cart") || "[]"
        );

        if (Array.isArray(savedCart)) {
            cart = savedCart;
        }

    } catch (error) {

        cart = [];

    }


    const existingItem = cart.find(
        item => Number(item.productId) === product.id
    );


    if (existingItem) {

        existingItem.quantity =
            Number(existingItem.quantity) + quantity;

    } else {

        cart.push({
            productId: product.id,
            quantity: quantity
        });

    }


    localStorage.setItem(
        "novamart-cart",
        JSON.stringify(cart)
    );


    if (typeof updateCartCount === "function") {
        updateCartCount();
    }


    addButton.textContent = "✓ Added to Cart!";

    setTimeout(() => {

        addButton.textContent = "🛒 Add to Cart";

    }, 1500);

});


}

// 5. DISPLAY RELATED PRODUCTS

function displayRelatedProducts(product) {


if (!product || !relatedProductsGrid) {
    return;
}

const relatedProducts = products
    .filter(item =>
        item.category === product.category &&
        item.id !== product.id
    )
    .slice(0, 4);

if (relatedProducts.length === 0) {

    relatedProductsGrid.innerHTML = `
        <p>Explore our other products!</p>
    `;

    return;
}

relatedProductsGrid.innerHTML = relatedProducts.map(item => `

    <article class="product-card">

        <a href="product-details.html?id=${item.id}">

            <img
                class="product-image"
                src="${item.image}"
                alt="${item.name}"
                loading="lazy"
            >

        </a>

        <div class="product-info">

            <h3 class="product-name">
                ${item.name}
            </h3>

            <p class="product-rating">
                ★ ${item.rating} (${item.reviews} reviews)
            </p>

            <p class="product-price">
                ${formatDetailsPrice(item.price)}
            </p>

            <a
                href="product-details.html?id=${item.id}"
                class="view-product-button"
            >
                View Details
            </a>

        </div>

    </article>

`).join("");


}

// 6. INITIALIZE PAGE

if (typeof products !== "undefined") {


if (selectedProduct) {

    displayProductDetails(selectedProduct);

    displayRelatedProducts(selectedProduct);

} else {

    displayProductDetails(null);

    relatedProductsGrid.innerHTML = "";

}


} else {


detailsContainer.innerHTML = `
    <p class="loading-message">
        Product data could not be loaded. Please refresh the page.
    </p>
`;


}
