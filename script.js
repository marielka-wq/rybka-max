
const defaultProducts = [
  {
    id: 1,
    name: "Форель",
    price: 1200,
    unit: "кг",
    category: "fish",
    emoji: "🐟",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=80",
    description: "Нежная рыба с насыщенным вкусом."
  },
  {
    id: 2,
    name: "Креветки",
    price: 1500,
    unit: "кг",
    category: "seafood",
    emoji: "🦐",
    image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=700&q=80",
    description: "Отборные креветки для любимых блюд."
  },
  {
    id: 3,
    name: "Красная икра",
    price: 2500,
    unit: "шт.",
    category: "delicacies",
    emoji: "🥫",
    image: "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=700&q=80",
    description: "Изысканный деликатес для особого случая."
  },
  {
    id: 4,
    name: "Кальмары",
    price: 650,
    unit: "кг",
    category: "seafood",
    emoji: "🦑",
    image: "https://images.unsplash.com/photo-1559737558-2fd5d5a5f7c1?auto=format&fit=crop&w=700&q=80",
    description: "Морепродукты для вкусных домашних блюд."
  },
  {
    id: 5,
    name: "Лосось",
    price: 1800,
    unit: "кг",
    category: "fish",
    emoji: "🐠",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=700&q=80",
    description: "Нежное филе с приятным морским вкусом."
  },
  {
    id: 6,
    name: "Мидии",
    price: 850,
    unit: "кг",
    category: "seafood",
    emoji: "🦪",
    image: "https://images.unsplash.com/photo-1559737558-2fd5d5a5f7c1?auto=format&fit=crop&w=700&q=80",
    description: "Отличный выбор для морского ужина."
  },
  {
    id: 7,
    name: "Красная рыба",
    price: 1600,
    unit: "кг",
    category: "fish",
    emoji: "🐟",
    image: "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=700&q=80",
    description: "Рыбный деликатес для вашего стола."
  },
  {
    id: 8,
    name: "Морской коктейль",
    price: 950,
    unit: "упак.",
    category: "seafood",
    emoji: "🦐",
    image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=700&q=80",
    description: "Ассорти морепродуктов для разнообразных блюд."
  }
];

const PRODUCTS_KEY = "rybka-products";
const ORDERS_KEY = "rybka-orders";

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

let products = readStorage(PRODUCTS_KEY, null);

if (!Array.isArray(products) || products.length === 0) {
  products = defaultProducts;
  saveProducts();
}

let orders = readStorage(ORDERS_KEY, []);
let cart = [];
let activeCategory = "all";
let searchQuery = "";

function saveProducts() {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function saveOrders() {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function formatPrice(value) {
  return Number(value).toLocaleString("ru-RU") + " ₽";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const headerCartCount = document.getElementById("header-cart-count");

function renderProducts() {
  const filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    productGrid.innerHTML = '<div class="empty-message">Товары не найдены. Попробуйте изменить поиск.</div>';
    return;
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        ${product.image
          ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`
          : ""}
        <div class="product-placeholder" style="display:${product.image ? "none" : "grid"}">
          ${escapeHTML(product.emoji || "🐟")}
        </div>
      </div>

      <div class="product-info">
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-description">${escapeHTML(product.description || "Вкусный продукт для вашего стола.")}</p>

        <div class="product-bottom">
          <div class="product-price">
            ${formatPrice(product.price)}
            <small>/ ${escapeHTML(product.unit)}</small>
          </div>
          <button class="add-button" type="button" data-add="${product.id}">
            В корзину +
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

document.querySelectorAll(".category-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-button").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderProducts();
  });
});

document.getElementById("search-input").addEventListener("input", event => {
  searchQuery = event.target.value.trim();
  renderProducts();
});

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  addToCart(Number(button.dataset.add));
});

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
}

function changeQuantity(productId, amount) {
  const item = cart.find(product => product.id === productId);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== productId);
  }

  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
}

function renderCart() {
  if (!cart.length) {
    cartItems.innerHTML = "<p>Корзина пока пустая. Добавьте товары из каталога.</p>";
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-row">
        <div>
          <div class="cart-product-name">${escapeHTML(item.name)}</div>
          <div class="cart-product-price">${formatPrice(item.price)} / ${escapeHTML(item.unit)}</div>
        </div>

        <div class="quantity-control">
          <button type="button" data-minus="${item.id}" aria-label="Уменьшить количество">−</button>
          <strong>${item.quantity}</strong>
          <button type="button" data-plus="${item.id}" aria-label="Увеличить количество">+</button>
        </div>

        <button class="remove-button" type="button" data-remove="${item.id}" aria-label="Удалить товар">×</button>
      </div>
    `).join("");
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  cartTotal.textContent = formatPrice(total);
  headerCartCount.textContent = count;
}

cartItems.addEventListener("click", event => {
  const minus = event.target.closest("[data-minus]");
  const plus = event.target.closest("[data-plus]");
  const remove = event.target.closest("[data-remove]");

  if (minus) changeQuantity(Number(minus.dataset.minus), -1);
  if (plus) changeQuantity(Number(plus.dataset.plus), 1);
  if (remove) removeFromCart(Number(remove.dataset.remove));
});

const deliveryType = document.getElementById("delivery-type");
const addressField = document.getElementById("address-field");
const addressInput = document.getElementById("customer-address");

deliveryType.addEventListener("change", () => {
  const isDelivery = deliveryType.value === "delivery";
  addressField.hidden = !isDelivery;
  addressInput.required = isDelivery;

  if (!isDelivery) addressInput.value = "";
});

document.getElementById("checkout-form").addEventListener("submit", event => {
  event.preventDefault();

  if (!cart.length) {
    alert("Сначала добавьте товары в корзину.");
    document.getElementById("cart").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const delivery = deliveryType.value;
  const address = addressInput.value.trim();
  const comment = document.getElementById("customer-comment").value.trim();

  if (!name || !phone || (delivery === "delivery" && !address)) {
    alert("Пожалуйста, заполните обязательные поля.");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = {
    id: Date.now(),
    date: new Date().toLocaleString("ru-RU"),
    name,
    phone,
    delivery,
    address: delivery === "delivery" ? address : "Самовывоз",
    comment,
    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      unit: item.unit,
      quantity: item.quantity
    })),
    total,
    status: "Новый"
  };

  orders.unshift(order);
  saveOrders();

  cart = [];
  renderCart();

  document.getElementById("checkout-form").reset();
  addressField.hidden = false;
  addressInput.required = true;

  const result = document.getElementById("order-result");
  result.textContent = `Заказ №${order.id} оформлен! Сумма: ${formatPrice(total)}. Это демонстрационный заказ — он сохранён только в этом браузере.`;

  renderAdminOrders();
  result.scrollIntoView({ behavior: "smooth", block: "center" });
});

// Панель администратора

const adminPanel = document.getElementById("admin-panel");

document.getElementById("admin-open-button").addEventListener("click", () => {
  adminPanel.hidden = false;
  renderAdminProducts();
  renderAdminOrders();
  adminPanel.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("admin-close-button").addEventListener("click", () => {
  adminPanel.hidden = true;
});

const adminForm = document.getElementById("admin-product-form");

function resetAdminForm() {
  adminForm.reset();
  document.getElementById("admin-edit-id").value = "";
  document.getElementById("admin-form-title").textContent = "Добавить товар";
  document.getElementById("admin-save-button").textContent = "Добавить товар";
  document.getElementById("admin-cancel-button").hidden = true;
}

document.getElementById("admin-cancel-button").addEventListener("click", resetAdminForm);

adminForm.addEventListener("submit", event => {
  event.preventDefault();

  const editId = document.getElementById("admin-edit-id").value;

  const productData = {
    name: document.getElementById("admin-name").value.trim(),
    price: Number(document.getElementById("admin-price").value),
    unit: document.getElementById("admin-unit").value,
    category: document.getElementById("admin-category").value,
    emoji: document.getElementById("admin-emoji").value.trim() || "🐟",
    image: document.getElementById("admin-image").value.trim(),
    description: document.getElementById("admin-description").value.trim()
  };

  if (!productData.name || !productData.price || productData.price < 1) {
    alert("Проверьте название и цену товара.");
    return;
  }

  if (editId) {
    const index = products.findIndex(item => item.id === Number(editId));

    if (index !== -1) {
      products[index] = {
        ...products[index],
        ...productData
      };
    }
  } else {
    products.push({
      id: Date.now(),
      ...productData
    });
  }

  saveProducts();
  resetAdminForm();
  renderProducts();
  renderAdminProducts();
});

function editProduct(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  document.getElementById("admin-edit-id").value = product.id;
  document.getElementById("admin-name").value = product.name;
  document.getElementById("admin-price").value = product.price;
  document.getElementById("admin-unit").value = product.unit;
  document.getElementById("admin-category").value = product.category;
  document.getElementById("admin-emoji").value = product.emoji || "🐟";
  document.getElementById("admin-image").value = product.image || "";
  document.getElementById("admin-description").value = product.description || "";

  document.getElementById("admin-form-title").textContent = "Изменить товар";
  document.getElementById("admin-save-button").textContent = "Сохранить изменения";
  document.getElementById("admin-cancel-button").hidden = false;

  adminForm.scrollIntoView({ behavior: "smooth" });
}

function deleteProduct(productId) {
  if (!confirm("Удалить этот товар?")) return;

  products = products.filter(item => item.id !== productId);
  cart = cart.filter(item => item.id !== productId);

  saveProducts();
  renderProducts();
  renderCart();
  renderAdminProducts();
}

function renderAdminProducts() {
  const list = document.getElementById("admin-product-list");

  if (!products.length) {
    list.innerHTML = "<p>Товаров пока нет.</p>";
    return;
  }

  list.innerHTML = products.map(product => `
    <div class="admin-product-row">
      <div>
        <strong>${escapeHTML(product.name)}</strong>
        <div>${formatPrice(product.price)} / ${escapeHTML(product.unit)}</div>
      </div>
      <div class="admin-actions">
        <button type="button" data-edit="${product.id}">Изменить</button>
        <button class="delete" type="button" data-delete="${product.id}">Удалить</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("admin-product-list").addEventListener("click", event => {
  const edit = event.target.closest("[data-edit]");
  const remove = event.target.closest("[data-delete]");

  if (edit) editProduct(Number(edit.dataset.edit));
  if (remove) deleteProduct(Number(remove.dataset.delete));
});

function renderAdminOrders() {
  const list = document.getElementById("admin-order-list");

  if (!orders.length) {
    list.innerHTML = "<p>Заказов пока нет.</p>";
    return;
  }

  list.innerHTML = orders.map(order => `
    <div class="admin-order-row">
      <div>
        <strong>Заказ №${order.id}</strong>
        <div>${escapeHTML(order.date)} · ${escapeHTML(order.name)}</div>
        <div>${escapeHTML(order.phone)} · ${escapeHTML(order.address)}</div>
        <div>${formatPrice(order.total)}</div>
        <div>${order.items.map(item => `${escapeHTML(item.name)} × ${item.quantity}`).join(", ")}</div>
        ${order.comment ? `<div>Комментарий: ${escapeHTML(order.comment)}</div>` : ""}
      </div>

      <select data-status="${order.id}">
        ${["Новый", "Подтверждён", "Готовится", "Передан в доставку", "Выполнен", "Отменён"].map(status =>
          `<option value="${status}" ${order.status === status ? "selected" : ""}>${status}</option>`
        ).join("")}
      </select>
    </div>
  `).join("");
}

document.getElementById("admin-order-list").addEventListener("change", event => {
  const select = event.target.closest("[data-status]");
  if (!select) return;

  const order = orders.find(item => item.id === Number(select.dataset.status));
  if (!order) return;

  order.status = select.value;
  saveOrders();
});

renderProducts();
renderCart();
renderAdminProducts();
renderAdminOrders();
