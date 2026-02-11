let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

let currentCategory = "All";
let currentSearch = "";
let currentSort = "default";

const categories = ["All", "Electronics", "Bags", "Footwear", "Accessories"];

const productGrid = document.getElementById("productGrid");
const categoryContainer = document.getElementById("categoryPills");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const cartCount = document.getElementById("cartCount");

document.addEventListener("DOMContentLoaded", () => {
    fetchProducts();
    renderCategories();
    updateCartCount();
});

async function fetchProducts() {
    const res = await fetch("products.json");
    products = await res.json();
    renderProducts();
}

function renderCategories() {
    categoryContainer.innerHTML = categories.map(cat =>
        `<button class="category-pill ${cat === currentCategory ? "active" : ""}" data-category="${cat}">${cat}</button>`
    ).join("");
}

categoryContainer.addEventListener("click", e => {
    const btn = e.target.closest(".category-pill");
    if (!btn) return;
    currentCategory = btn.dataset.category;
    renderCategories();
    renderProducts();
});

searchInput.addEventListener("input", e => {
    currentSearch = e.target.value.toLowerCase();
    renderProducts();
});

sortSelect.addEventListener("change", e => {
    currentSort = e.target.value;
    renderProducts();
});

function renderProducts() {
    let filtered = products.filter(p =>
        (currentCategory === "All" || p.category === currentCategory) &&
        p.name.toLowerCase().includes(currentSearch)
    );

    if (currentSort === "price-asc") filtered.sort((a, b) => a.price - b.price);
    if (currentSort === "price-desc") filtered.sort((a, b) => b.price - a.price);
    if (currentSort === "rating") filtered.sort((a, b) => b.rating - a.rating);

    productGrid.innerHTML = filtered.map(product => `
        <div class="product-card" data-id="${product.id}">
            <button class="card-cart-btn" onclick="addToCart(${product.id}); event.stopPropagation();">🛒</button>
            <div class="product-image-wrapper">
                <img src="${product.image}" class="product-image">
            </div>
            <div class="product-info">
                <small>${product.category}</small>
                <h3>${product.name}</h3>
                <div style="display:flex; justify-content:space-between;">
                    <span class="product-price">₹${product.price.toLocaleString("en-IN")}</span>
                    <span>⭐ ${product.rating}</span>
                </div>
            </div>
        </div>
    `).join("");

    document.querySelectorAll(".product-card").forEach(card => {
        card.addEventListener("click", () => {
            const product = products.find(p => p.id == card.dataset.id);
            openProductModal(product);
        });
    });
}

function addToCart(id) {
    const product = products.find(p => p.id == id);
    const existing = cart.find(item => item.id == id);

    if (existing) existing.qty++;
    else cart.push({ ...product, qty: 1 });

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    cartCount.textContent = cart.reduce((sum, i) => sum + i.qty, 0);
}

function openProductModal(product) {
    document.getElementById("modalBody").innerHTML = `
        <img src="${product.image}" style="width:100%; border-radius:15px; margin-bottom:15px;">
        <h2>${product.name}</h2>
        <p>${product.category} - ⭐ ${product.rating}</p>
        <h3 class="product-price">₹${product.price.toLocaleString("en-IN")}</h3>
        <button class="cart-btn" style="width:100%" onclick="addToCart(${product.id})">Add to Cart</button>
    `;
    document.getElementById("productModal").classList.remove("hidden");
}

document.getElementById("closeModal").onclick = () =>
    document.getElementById("productModal").classList.add("hidden");

document.getElementById("cartBtn").onclick = () => {
    const cartItems = document.getElementById("cartItems");
    let total = 0;

    cartItems.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="cart-item">
                <img src="${item.image}">
                <div>
                    <div>${item.name}</div>
                    <small>₹${item.price} x ${item.qty}</small>
                </div>
            </div>
        `;
    }).join("");

    cartItems.innerHTML += `<div style="text-align:right;"><b>Total: ₹${total.toLocaleString("en-IN")}</b></div>`;

    document.getElementById("cartModal").classList.remove("hidden");
};

document.getElementById("closeCart").onclick = () =>
    document.getElementById("cartModal").classList.add("hidden");

document.getElementById("darkToggle").onclick = () => {
    document.body.classList.toggle("dark-mode");
};
