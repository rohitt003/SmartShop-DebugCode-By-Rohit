const products = [
  {id:1,name:"Wireless Headphones",category:"electronics",price:2499,icon:"🎧",description:"Comfortable everyday audio"},
  {id:2,name:"Smart Watch",category:"electronics",price:3299,icon:"⌚",description:"Track your daily activity"},
  {id:3,name:"Bluetooth Speaker",category:"electronics",price:1799,icon:"🔊",description:"Compact portable sound"},
  {id:4,name:"Classic T-Shirt",category:"fashion",price:599,icon:"👕",description:"Soft cotton everyday wear"},
  {id:5,name:"Running Shoes",category:"fashion",price:2199,icon:"👟",description:"Lightweight daily comfort"},
  {id:6,name:"Travel Backpack",category:"fashion",price:1499,icon:"🎒",description:"Room for your essentials"},
  {id:7,name:"Desk Lamp",category:"home",price:899,icon:"💡",description:"A bright, simple desk lamp"},
  {id:8,name:"Coffee Mug Set",category:"home",price:499,icon:"☕",description:"Two ceramic mugs"},
  {id:9,name:"Table Clock",category:"home",price:799,icon:"⏰",description:"A minimal bedside clock"}
];

const STORAGE_KEY = "shopsmart-cart";
let cart = [];

const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const productCount = document.getElementById("product-count");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-select");
const cartMessage = document.getElementById("cart-message");

function formatPrice(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function renderProducts() {
  const searchTerm = searchInput.value.trim();
  const selectedCategory = categoryFilter.value;
  const sortValue = sortSelect.value;

  let visibleProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes (searchTerm.toLowerCase());
   const matchesCategory =  selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // const matchesSearch = product.name.toLowercase().includes (searchTerm.toLowercase());

  if (sortValue === "low-high") visibleProducts.sort((a,b) => a.price-b.price);
  if (sortValue === "high-low") visibleProducts.sort((a,b) => b.price-a.price);

  productCount.textContent = `${visibleProducts.length} products`;
  productList.innerHTML = "";

  if (!visibleProducts.length) {
    productList.innerHTML = '<p class="empty">No products found.</p>';
    return;
  }

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product";
    card.innerHTML = `
      <div class="picture">${product.icon}</div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="product-foot"><span class="price">${formatPrice(product.price)}</span>
      <button class="add" data-product-id="${product.id}">Add to cart</button></div>`;
    productList.appendChild(card);
  });
}

function addToCart(productId) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({id:productId,quantity:1});
  saveCart();
  renderCart();
  cartMessage.textContent = "Product added to your cart.";
}

function updateQuantity(productId, change) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderProducts();
  renderCart();
  cartMessage.textContent = "Your cart has been cleared.";
}
function calculateSubtotal() {
  return cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return product ? total + product.price * (item.quantity) : total;
  }, 0);
}




function renderCart() {
  cartItems.innerHTML = "";
  cartCount.textContent = cart.reduce((sum,item) => sum + item.quantity, 0);
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty">Your cart is empty.</p>';
  } else {
    cart.forEach((item) => {
      const product = products.find((entry) => entry.id === item.id);
      if (!product) return;
      const row = document.createElement("div");
      row.className = "cart-row";
      row.innerHTML = `<div><strong>${product.name}</strong><small>${formatPrice(product.price)} each</small>
        <div class="qty"><button data-action="decrease" data-product-id="${product.id}">−</button>
        <span>${item.quantity}</span><button data-action="increase" data-product-id="${product.id}">+</button></div></div>
        <div><strong>${formatPrice(product.price * item.quantity)}</strong>
        <button class="remove" data-action="remove" data-product-id="${product.id}">Remove</button></div>`;
      cartItems.appendChild(row);
    });
  }
  cartSubtotal.textContent = formatPrice(calculateSubtotal());
}

// function saveCart() {
//   localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
// }

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Unable to save cart:", error);
    cartMessage.textContent = "Unable to save your cart.";
  }
}

function loadCart() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try { cart = JSON.parse(saved); } catch (error) { cart = []; }
}

function checkout() {
  if (!cart.length) {
    cartMessage.textContent = "Your cart is empty. Add a product before checkout.";
    return;
  }
  cartMessage.textContent = `Order placed successfully! Total: ${formatPrice(calculateSubtotal())}`;
  cart = [];
  saveCart();
  renderCart();
}

productList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product-id]");
  if (button) addToCart(Number(button.dataset.productId));
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.productId);
  if (button.dataset.action === "increase") updateQuantity(id, 1);
  if (button.dataset.action === "decrease") updateQuantity(id, -1);
  if (button.dataset.action === "remove") removeFromCart(id);
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);
document.getElementById("clear-cart").addEventListener("click", clearCart);
document.getElementById("checkout-button").addEventListener("click", checkout);

loadCart();
renderProducts();
renderCart();
