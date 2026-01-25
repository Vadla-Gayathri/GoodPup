// ================= CART DATA =================
let cart = {}; // { name: { price, qty } }

// ================= PAGE LOAD =================
document.addEventListener("DOMContentLoaded", () => {

  // CATEGORY FILTER
  const buttons = document.querySelectorAll(".shop-sidebar button[data-filter]");
  const cards = document.querySelectorAll(".shop-card");

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      button.classList.add("active");

      const filter = button.dataset.filter;

      cards.forEach(card => {
        card.style.display =
          filter === "all" || card.dataset.category === filter
            ? "block"
            : "none";
      });
    });
  });

  renderCart();
});

// ================= ADD TO CART =================
function addToCart(name, price) {
  if (cart[name]) {
    cart[name].qty++;
  } else {
    cart[name] = { price, qty: 1 };
  }
  renderCart();
}

// ================= INCREASE QTY =================
function increaseQty(name) {
  cart[name].qty++;
  renderCart();
}

// ================= DECREASE QTY =================
function decreaseQty(name) {
  cart[name].qty--;
  if (cart[name].qty === 0) {
    delete cart[name];
  }
  renderCart();
}

// ================= RENDER CART =================
function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  cartItems.innerHTML = "";
  let total = 0;
  const itemNames = Object.keys(cart);

  if (itemNames.length === 0) {
    cartItems.innerHTML = `
      <li style="text-align:center;color:#777;">
        Your cart is empty 🐶
      </li>
    `;
    cartTotal.textContent = "₹0";
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = "0.6";
    return;
  }

  itemNames.forEach(name => {
    const item = cart[name];
    total += item.price * item.qty;

    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <span>${name}</span>
      <div class="qty-controls">
        <button onclick="decreaseQty('${name}')">−</button>
        <span>${item.qty}</span>
        <button onclick="increaseQty('${name}')">+</button>
      </div>
    `;

    cartItems.appendChild(li);
  });

  cartTotal.textContent = `₹${total}`;
  checkoutBtn.disabled = false;
  checkoutBtn.style.opacity = "1";
}

// ================= CHECKOUT (OPEN MODAL) =================
function checkout() {
  const modal = document.getElementById("checkoutModal");
  const modalItems = document.getElementById("modalItems");
  const modalTotal = document.getElementById("modalTotal");

  modalItems.innerHTML = "";
  let total = 0;

  for (let name in cart) {
    const item = cart[name];
    const itemTotal = item.price * item.qty;
    total += itemTotal;

    modalItems.innerHTML += `
      <li class="modal-item">
        <span>${name} × ${item.qty}</span>
        <span>₹${itemTotal}</span>
      </li>
    `;
  }

  modalTotal.textContent = `₹${total}`;
  modal.style.display = "flex";
}

// ================= CLOSE MODAL =================
function closeModal() {
  document.getElementById("checkoutModal").style.display = "none";
}

// ================= CONFIRM ORDER =================
function confirmOrder() {
  closeModal();
  cart = {}; // clear cart
  renderCart();
}
