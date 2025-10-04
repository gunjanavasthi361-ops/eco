function loadCart() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartItemsDiv = document.getElementById("cart-items");
  const cartTotalDiv = document.getElementById("cart-total");
  if (!cartItemsDiv || !cartTotalDiv) {
    // Not on cart page; just update the cart count badge
    updateCartCount();
    return;
  }

  cartItemsDiv.innerHTML = "";

  if (cart.length === 0) {
    cartItemsDiv.innerHTML = "<p>Your cart is empty 🌱</p>";
    cartTotalDiv.textContent = "";
    return;
  }

  // Group identical products
  const groups = {};
  for (const item of cart) {
    const key = item._id || item.id || item.productId || item.name;
    if (!groups[key]) groups[key] = { product: item, quantity: 0 };
    groups[key].quantity += 1;
  }

  let total = 0;
  Object.values(groups).forEach(({ product, quantity }) => {
    total += product.price * quantity;

    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <img src="${product.image}" alt="${product.name}" width="60">
      <div class="cart-item-info">
        <span class="cart-item-name">${product.name}</span>
        <span class="cart-item-price">₹${product.price}</span>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="decreaseQuantity('${product._id || product.id}')">−</button>
        <span class="qty">${quantity}</span>
        <button class="qty-btn" onclick="increaseQuantity('${product._id || product.id}')">+</button>
      </div>
      <button class="remove-all" onclick="removeAllOfProduct('${product._id || product.id}')">Remove</button>
    `;
    cartItemsDiv.appendChild(div);
  });

  cartTotalDiv.textContent = `Total: ₹${total}`;
  updateCartCount();
}

function removeFromCart(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

// Remove all instances of a product
function removeAllOfProduct(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart = cart.filter((p) => (p._id || p.id) != id);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

// Increase quantity by adding another instance
function increaseQuantity(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const sample = cart.find((p) => (p._id || p.id) == id);
  if (sample) {
    cart.push(sample);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
  }
}

// Decrease quantity by removing one instance
function decreaseQuantity(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const index = cart.findIndex((p) => (p._id || p.id) == id);
  if (index !== -1) {
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
  }
}

function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  document.getElementById("cart-count").textContent = cart.length;
}

// Run cart rendering safely on any page
try { loadCart(); } catch {}

// Checkout flow additions
document.addEventListener("DOMContentLoaded", () => {
  const buyNowBtn = document.getElementById("buy-now");
  const checkout = document.getElementById("checkout");
  const placeOrderBtn = document.getElementById("place-order");
  const addressForm = document.getElementById("address-form");
  const addressMsg = document.getElementById("address-msg");
  const errorEl = document.getElementById("checkout-error");
  const successEl = document.getElementById("checkout-success");
  const paymentDetails = document.getElementById("payment-details");
  const paymentStatus = document.getElementById("payment-status");
  let paymentOk = false;
  let addressValid = false;

  if (!buyNowBtn) return;

  buyNowBtn.addEventListener("click", async () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      alert("Please login first.");
      window.location.href = "login.html";
      return;
    }
    checkout.style.display = "block";

    try { renderAuthNav(); } catch {}

    // Load delivery info if present
    try {
      const delivery = await getMyDelivery(token);
      if (delivery) {
        for (const key of ["addressLine1","addressLine2","city","state","postalCode","country","email","phone","alternatePhone"]) {
          const el = document.getElementById(key);
          if (el && delivery[key]) el.value = delivery[key];
        }
      }
    } catch {}
  });

  // Helper: collect and validate address
  function getDeliveryFromForm() {
    const delivery = {
      addressLine1: document.getElementById("addressLine1")?.value.trim(),
      addressLine2: document.getElementById("addressLine2")?.value.trim(),
      city: document.getElementById("city")?.value.trim(),
      state: document.getElementById("state")?.value.trim(),
      postalCode: document.getElementById("postalCode")?.value.trim(),
      country: document.getElementById("country")?.value.trim(),
      email: document.getElementById("email")?.value.trim(),
      phone: document.getElementById("phone")?.value.trim(),
      alternatePhone: document.getElementById("alternatePhone")?.value.trim(),
    };
    const requiredFilled = !!(delivery.addressLine1 && delivery.city && delivery.state && delivery.postalCode && delivery.country && delivery.email && delivery.phone);
    const pincodeOk = /^\d{6}$/.test(delivery.postalCode || "");
    addressValid = requiredFilled && pincodeOk;
    return { delivery, valid: addressValid };
  }

  // Payment method UI and flows
  document.querySelectorAll('input[name="payment"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const { valid } = getDeliveryFromForm();
      if (!valid) {
        // Block payment selection until address is valid
        errorEl.textContent = "Please complete delivery information before selecting payment.";
        errorEl.style.display = "block";
        paymentDetails.style.display = "none";
        // uncheck the radio
        radio.checked = false;
        // focus address form
        document.getElementById('addressLine1')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      paymentOk = false;
      successEl.style.display = "none";
      errorEl.style.display = "none";
      paymentStatus.style.display = "none";
      paymentDetails.style.display = "block";
      if (radio.value === 'upi') {
        paymentDetails.innerHTML = `
          <label>UPI ID
            <input id="upiId" placeholder="name@bank" required>
          </label>
          <button id="pay-upi" class="btn-primary" type="button">Verify & Pay</button>
        `;
        document.getElementById('pay-upi').onclick = () => {
          if (!getDeliveryFromForm().valid) {
            errorEl.textContent = "Please complete delivery information before paying.";
            errorEl.style.display = "block";
            return;
          }
          const upiId = document.getElementById('upiId').value.trim();
          if (!upiId) { alert('Enter UPI ID'); return; }
          paymentStatus.style.display = "block";
          paymentStatus.textContent = 'Verifying UPI payment...';
          setTimeout(() => {
            paymentOk = true;
            paymentStatus.textContent = 'Payment successful via UPI.';
            // Auto-place the order on successful payment
            placeOrder();
          }, 10000);
        };
      } else if (radio.value === 'card') {
        paymentDetails.innerHTML = `
          <div class="row">
            <input id="cardNumber" placeholder="Card Number" inputmode="numeric" maxlength="19">
            <input id="cardName" placeholder="Name on Card">
          </div>
          <div class="row">
            <input id="cardExpiry" placeholder="MM/YY" maxlength="5">
            <input id="cardCvv" placeholder="CVV" inputmode="numeric" maxlength="4">
          </div>
          <button id="pay-card" class="btn-primary" type="button">Pay</button>
          <div id="card-step" style="margin-top:8px"></div>
        `;
        document.getElementById('pay-card').onclick = () => {
          if (!getDeliveryFromForm().valid) {
            errorEl.textContent = "Please complete delivery information before paying.";
            errorEl.style.display = "block";
            return;
          }
          const step = document.getElementById('card-step');
          step.innerHTML = `
            <label>Enter 4-digit OTP
              <input id="cardOtp" placeholder="____" inputmode="numeric" maxlength="4">
            </label>
            <button id="verify-otp" type="button">Verify OTP</button>
          `;
          document.getElementById('verify-otp').onclick = () => {
            const otp = document.getElementById('cardOtp').value.trim();
            if (otp.length !== 4) { alert('Enter 4-digit OTP'); return; }
            paymentStatus.style.display = "block";
            paymentStatus.textContent = 'Payment pending verification...';
            setTimeout(() => {
              paymentOk = true;
              paymentStatus.textContent = 'Payment successful via Card.';
              // Auto-place the order on successful payment
              placeOrder();
            }, 6000);
          };
        };
      } else {
        paymentDetails.style.display = "none";
        paymentStatus.style.display = "none";
        // COD still requires valid address
        paymentOk = !!getDeliveryFromForm().valid;
        if (!paymentOk) {
          errorEl.textContent = "Please complete delivery information before Cash on Delivery.";
          errorEl.style.display = "block";
          radio.checked = false;
          document.getElementById('addressLine1')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });
  });

  addressForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    addressMsg.textContent = "";
    const token = localStorage.getItem("authToken");
    const { delivery, valid } = getDeliveryFromForm();
    if (!valid) {
      addressMsg.textContent = "Please fill all required fields correctly (6-digit Pincode).";
      return;
    }
    try {
      await updateMyDelivery(token, delivery);
      addressMsg.textContent = "Delivery info saved.";
      addressValid = true;
    } catch (e) {
      addressMsg.textContent = "Failed to save delivery info.";
    }
  });

  async function placeOrder() {
    errorEl.style.display = "none";
    successEl.style.display = "none";

    const token = localStorage.getItem("authToken");
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
      errorEl.textContent = "Your cart is empty.";
      errorEl.style.display = "block";
      return;
    }

    const payment = document.querySelector('input[name="payment"]:checked');
    if (!payment) {
      errorEl.textContent = "Please select a payment method.";
      errorEl.style.display = "block";
      return;
    }

    if (!paymentOk) {
      errorEl.textContent = "Complete payment before placing the order.";
      errorEl.style.display = "block";
      return;
    }

    const { delivery, valid } = getDeliveryFromForm();
    if (!valid) {
      errorEl.textContent = "Please complete delivery information before placing the order.";
      errorEl.style.display = "block";
      document.getElementById('addressLine1')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const items = cart.map(item => ({
      name: item.name,
      price: item.price,
      image: item.image,
      productId: item._id || item.id,
      quantity: 1,
    }));

    try {
      const { id } = await createOrder(token, { items, delivery, paymentMethod: payment.value });
      localStorage.removeItem("cart");
      loadCart();
      successEl.textContent = `Order placed successfully (ID: ${id}).`;
      successEl.style.display = "block";
      // Smooth-scroll to success message
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Redirect to orders page after a short pause
      setTimeout(() => { window.location.href = 'orders.html'; }, 1200);
    } catch (e) {
      errorEl.textContent = e.message || "Failed to place order.";
      errorEl.style.display = "block";
    }
  }

  placeOrderBtn?.addEventListener("click", placeOrder);
});
