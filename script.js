// Bean Boutique - Mini Project 2
// One external JavaScript file shared by all four pages.

"use strict";

// 1) Data stored in an array. Cart changes are saved in localStorage.
const menuProducts = [
  { id: "espresso", name: "Classic Espresso", price: 3.00 },
  { id: "latte", name: "Vanilla Latte", price: 4.50 },
  { id: "mocha", name: "Iced Mocha", price: 4.75 },
  { id: "matcha", name: "Matcha Tea", price: 4.00 },
  { id: "croissant", name: "Butter Croissant", price: 2.75 },
  { id: "brownie", name: "Chocolate Brownie", price: 3.25 }
];

let cart = JSON.parse(localStorage.getItem("beanBoutiqueCart")) || [];

// 2) Finding elements: getElementById, querySelector, querySelectorAll.
const cartCount = document.getElementById("cartCount");
const themeToggle = document.getElementById("themeToggle");
const menuSearch = document.querySelector("#menuSearch");
const menuCards = document.querySelectorAll(".menu-item");
const yearElement = document.querySelector("#year");

// Update common elements if they exist on the current page.
if (yearElement) yearElement.textContent = new Date().getFullYear();
updateCartCount();
applySavedTheme();

// 3) Theme toggle and localStorage.
if (themeToggle) {
  themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    const darkIsOn = document.body.classList.contains("dark-mode");
    localStorage.setItem("beanBoutiqueTheme", darkIsOn ? "dark" : "light");
    themeToggle.textContent = darkIsOn ? "☀️ Light mode" : "🌙 Dark mode";
  });
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem("beanBoutiqueTheme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    if (themeToggle) themeToggle.textContent = "☀️ Light mode";
  }
}

// 4) Live search uses the input event and changes the DOM.
if (menuSearch) {
  menuSearch.addEventListener("input", function (event) {
    const searchText = event.target.value.toLowerCase().trim();
    let visibleCount = 0;

    menuCards.forEach(function (card) {
      const productName = card.dataset.name.toLowerCase();
      const productCategory = card.dataset.category.toLowerCase();
      const matches = productName.includes(searchText) || productCategory.includes(searchText);
      card.classList.toggle("d-none", !matches);
      if (matches) visibleCount++;
    });

    const feedback = document.getElementById("menuFeedback");
    const emptyMessage = document.getElementById("emptySearch");
    if (feedback) feedback.textContent = `Showing ${visibleCount} menu item(s)`;
    if (emptyMessage) emptyMessage.classList.toggle("d-none", visibleCount !== 0);
  });

  // keydown event: Escape clears the search field.
  menuSearch.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      menuSearch.value = "";
      menuSearch.dispatchEvent(new Event("input"));
    }
  });
}

// 5) Event delegation: one click listener on the menu parent handles all add buttons.
const menuList = document.getElementById("menuList");
if (menuList) {
  menuList.addEventListener("click", function (event) {
    const addButton = event.target.closest(".add-to-cart");
    if (!addButton) return;

    const productId = addButton.dataset.id;
    const selectedProduct = menuProducts.find(product => product.id === productId);
    if (!selectedProduct) return;

    cart.push(selectedProduct);
    saveCart();
    renderCart();
    addButton.textContent = "Added ✓";
    addButton.setAttribute("aria-label", `${selectedProduct.name} added to cart`);
    window.setTimeout(() => {
      addButton.textContent = "Add to cart";
      addButton.setAttribute("aria-label", "Add to cart");
    }, 900);
  });
}

// 6) Render cart with createElement, append, DocumentFragment and template.
function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartTotal = document.getElementById("cartTotal");
  const template = document.getElementById("cartItemTemplate");
  if (!cartItems || !cartEmpty || !cartTotal || !template) return;

  cartItems.textContent = "";
  const fragment = document.createDocumentFragment();
  let total = 0;

  cart.forEach(function (product, index) {
    const item = template.content.cloneNode(true);
    const row = item.querySelector(".cart-row");
    const name = item.querySelector(".cart-item-name");
    const price = item.querySelector(".cart-item-price");
    const removeButton = item.querySelector(".remove-item");

    name.textContent = product.name;
    price.textContent = `$${product.price.toFixed(2)}`;
    removeButton.dataset.index = index;
    row.dataset.productId = product.id;

    // DOM tree navigation examples: parentElement, children, nextElementSibling.
    const rowParent = row.parentElement;
    const rowChildren = row.children;
    const priceElement = name.nextElementSibling;
    // These references demonstrate navigation and are intentionally not altered.
    void rowParent; void rowChildren; void priceElement;

    fragment.append(item);
    total += product.price;
  });

  cartItems.append(fragment);
  cartEmpty.classList.toggle("d-none", cart.length > 0);
  cartTotal.textContent = `$${total.toFixed(2)}`;
  updateCartCount();
}

// Event delegation for remove buttons. closest() finds the clicked button.
const cartItemsElement = document.getElementById("cartItems");
if (cartItemsElement) {
  cartItemsElement.addEventListener("click", function (event) {
    const removeButton = event.target.closest(".remove-item");
    if (!removeButton) return;

    const itemIndex = Number(removeButton.dataset.index);
    if (Number.isInteger(itemIndex) && itemIndex >= 0) {
      cart.splice(itemIndex, 1);
      saveCart();
      renderCart();
    }
  });
}

// Remove all cart products.
const clearCartButton = document.getElementById("clearCart");
if (clearCartButton) {
  clearCartButton.addEventListener("click", function () {
    cart = [];
    saveCart();
    renderCart();
  });
}

function updateCartCount() {
  if (cartCount) cartCount.textContent = cart.length;
}

function saveCart() {
  localStorage.setItem("beanBoutiqueCart", JSON.stringify(cart));
}

// First render when the Menu page is opened.
renderCart();

// 7) Contact form: submit event, FormData, preventDefault and validation.
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const feedback = document.getElementById("formFeedback");

    if (!name || !email || !message) {
      showFormFeedback("Please complete all fields before sending.", "error");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      showFormFeedback("Please enter a valid email address.", "error");
      return;
    }

    showFormFeedback(`Thank you, ${name}! Your message has been checked successfully.`, "success");
    contactForm.reset();

    function showFormFeedback(messageText, status) {
      feedback.textContent = messageText;
      feedback.classList.remove("success", "error");
      feedback.classList.add(status);
    }
  });
}

// 8) FAQ interaction: event delegation on the parent list.
const faqList = document.getElementById("faqList");
if (faqList) {
  faqList.addEventListener("click", function (event) {
    const questionButton = event.target.closest(".faq-question");
    if (!questionButton) return;

    const faqItem = questionButton.closest(".faq-item");
    const isOpen = faqItem.classList.toggle("open");
    questionButton.setAttribute("aria-expanded", String(isOpen));
    const sign = questionButton.querySelector("span");
    sign.textContent = isOpen ? "−" : "+";
  });
}

// Extra DOM manipulation examples: create, prepend, style, dataset and remove.
// This small status note is created dynamically on the menu page.
if (menuList) {
  const statusNote = document.createElement("p");
  statusNote.classList.add("menu-status");
  statusNote.dataset.role = "dynamic-note";
  statusNote.textContent = "Tip: use the search box to filter drinks and treats.";
  statusNote.style.color = "var(--caramel)";
  statusNote.style.fontWeight = "600";
  menuList.parentElement.prepend(statusNote);
}
