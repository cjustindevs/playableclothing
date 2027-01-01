// The sign-in is only for the demo. A real store must check it on a server.
const LOGIN_USERNAME = "admin";
const LOGIN_PASSWORD = "1234";

const byId = id => document.getElementById(id);
const money = amount => `$${amount.toFixed(2)}`;
const findProduct = id => allProducts.find(product => product.id === id);
const randomItem = list => list[Math.floor(Math.random() * list.length)];

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function button(className, text, onClick) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
}

function productImage(product, alt = "") {
    const image = element("img");
    image.src = product.img;
    image.alt = alt;
    image.loading = "lazy";
    return image;
}

function icon(path) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", path);
    svg.append(line);
    return svg;
}

// Private browsing can block storage. The store still works without it.
const storage = {
    read(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch {
            return null;
        }
    },
    write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Keep the value for this visit only.
        }
    }
};

let notificationTimer;

function showNotification(message) {
    const box = byId("notification");
    box.textContent = message;
    // Showing it again keeps it above an open window.
    if (box.matches(":popover-open")) box.hidePopover();
    box.showPopover();
    clearTimeout(notificationTimer);
    notificationTimer = setTimeout(() => box.hidePopover(), 2500);
}

// ---------- Sign in ----------

function login(event) {
    event.preventDefault();
    const correct = byId("username").value.trim() === LOGIN_USERNAME
        && byId("password").value.trim() === LOGIN_PASSWORD;

    byId("login-error").textContent = correct ? "" : "Wrong username or password.";
    if (correct) {
        byId("password").value = "";
        enterStore();
    }
}

function enterStore() {
    storage.write("isLoggedIn", true);
    setStoreOpen(true);
}

function logout() {
    storage.write("isLoggedIn", false);
    setStoreOpen(false);
    byId("username").focus();
}

function setStoreOpen(isOpen) {
    byId("login-page").hidden = isOpen;
    byId("main-content").hidden = !isOpen;
    window.scrollTo(0, 0);
}

// ---------- Outfit builder ----------

const inCategory = (...ids) => catalog.filter(c => ids.includes(c.id)).flatMap(c => c.products);

const slots = [
    { id: "cap", label: "cap", items: inCategory("cap"), start: "cap-7" },
    { id: "top", label: "top", items: inCategory("jacket", "shirt").filter(p => p !== puffer), start: "jacket-6" },
    { id: "pants", label: "pants", items: inCategory("pants"), start: "pants-1" },
    { id: "shoes", label: "shoes", items: inCategory("shoes"), start: "shoes-1" }
];

const savedFit = storage.read("fit") || {};

slots.forEach(slot => {
    const saved = savedFit[slot.id] || {};
    slot.product = slot.items.find(p => p.id === saved.product) || findProduct(slot.start);
    const sizes = slot.product.sizes;
    slot.size = sizes ? (sizes.includes(saved.size) ? saved.size : sizes[Math.floor(sizes.length / 2)]) : "";

    slot.piece = element("div", `piece piece-${slot.id}`);
    slot.image = element("img");
    slot.piece.append(slot.image);

    const back = button(`switch switch-back switch-${slot.id}`, undefined, () => stepSlot(slot, -1));
    back.setAttribute("aria-label", `Previous ${slot.label}`);
    back.append(icon("M15 4 7 12l8 8"));
    const next = button(`switch switch-next switch-${slot.id}`, undefined, () => stepSlot(slot, 1));
    next.setAttribute("aria-label", `Next ${slot.label}`);
    next.append(icon("m9 4 8 8-8 8"));

    byId("stage").append(slot.piece, back, next);
    addSwipe(slot);
});

function stepSlot(slot, step) {
    const index = slot.items.indexOf(slot.product) + step;
    setSlot(slot, slot.items[(index + slot.items.length) % slot.items.length], step);
}

function setSlot(slot, product, direction = 1) {
    slot.product = product;
    drawFit();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && slot.image.animate) {
        slot.image.animate(
            [{ transform: `translateX(${direction * 40}%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
            { duration: 260, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
    }
}

// Swipe a piece sideways on a phone to switch it.
function addSwipe(slot) {
    let startX = null;
    slot.piece.addEventListener("pointerdown", event => { startX = event.clientX; });
    slot.piece.addEventListener("pointerup", event => {
        const distance = startX === null ? 0 : event.clientX - startX;
        startX = null;
        if (Math.abs(distance) > 30) stepSlot(slot, distance < 0 ? 1 : -1);
    });
    slot.piece.addEventListener("pointercancel", () => { startX = null; });
}

function drawFit() {
    byId("fit-list").replaceChildren(...slots.map(slot => {
        slot.image.src = slot.product.img;
        slot.image.alt = slot.product.name;
        slot.image.draggable = false;

        const row = element("li");
        const name = button("fit-name", slot.product.name, () => openModal(slot.product));
        row.append(name, element("span", "fit-price", money(slot.product.price)));

        if (slot.product.sizes) {
            const label = element("label", "fit-size", "Size ");
            const select = element("select");
            select.setAttribute("aria-label", `Size of ${slot.product.name}`);
            select.append(...slot.product.sizes.map(size => new Option(size, size, false, size === slot.size)));
            select.addEventListener("change", () => {
                slot.size = select.value;
                saveFit();
            });
            label.append(select);
            row.append(label);
        } else {
            row.append(element("span", "fit-size", "One size"));
        }
        return row;
    }));

    byId("fit-total").textContent = money(slots.reduce((sum, slot) => sum + slot.product.price, 0));
    saveFit();
}

function saveFit() {
    storage.write("fit", Object.fromEntries(slots.map(slot => [slot.id, { product: slot.product.id, size: slot.size }])));
}

function shuffleFit() {
    slots.forEach((slot, i) => {
        setSlot(slot, randomItem(slot.items.filter(product => product !== slot.product)), i % 2 ? -1 : 1);
    });
}

function tryInFit(product, size) {
    const slot = slots.find(s => s.items.includes(product));
    if (size) slot.size = size;
    byId("product-modal").close();
    showCategory("all");
    setSlot(slot, product);
}

// ---------- Product cards ----------

function createCard(product) {
    const card = element("article", "card");
    const open = button("card-open", undefined, () => openModal(product));
    open.setAttribute("aria-label", `${product.name}, ${money(product.price)}`);
    open.append(productImage(product));
    if (product.isNew) open.append(element("span", "new-tag", "New"));

    const text = element("div", "card-text");
    text.append(
        element("h3", "", product.name),
        element("p", "card-price", money(product.price)),
        element("p", "brand", product.brand)
    );
    card.append(open, text);
    return card;
}

function createTile(category, productId) {
    const tile = button(`tile tile-${category.id}`, undefined, () => showCategory(category.id));
    tile.append(productImage(findProduct(productId)), element("span", "tile-name", category.title), element("span", "tile-count", `${category.products.length} products`));
    return tile;
}

// ---------- Pages ----------

let currentCategory = "all";
let currentSearch = "";

const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "name-asc": (a, b) => a.name.localeCompare(b.name)
};

function showCategory(category) {
    currentCategory = category;
    currentSearch = "";
    byId("nav-search").value = "";
    drawPage();
    window.scrollTo(0, 0);
}

function search() {
    currentSearch = byId("nav-search").value.toLowerCase().trim();
    currentCategory = "all";
    drawPage();
    window.scrollTo(0, 0);
}

function drawPage() {
    const isHome = currentCategory === "all" && !currentSearch;
    byId("home-page").hidden = !isHome;
    byId("list-page").hidden = isHome;

    document.querySelectorAll("#category-nav button").forEach(item => {
        item.setAttribute("aria-current", String(!currentSearch && item.dataset.category === currentCategory));
    });

    if (isHome) return;

    const category = catalog.find(c => c.id === currentCategory);
    const words = currentSearch.split(/\s+/);
    const products = category
        ? [...category.products]
        : allProducts.filter(product => {
            const text = `${product.name} ${product.brand} ${catalog.find(c => c.id === product.category).title}`.toLowerCase();
            return words.every(word => text.includes(word));
        });
    const sorter = sorters[byId("sort-products").value];
    if (sorter) products.sort(sorter);

    byId("list-title").textContent = category ? category.title : "Search results";
    byId("result-count").textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;

    if (products.length > 0) {
        byId("product-grid").replaceChildren(...products.map(createCard));
        return;
    }

    const empty = element("div", "empty-state");
    empty.append(
        element("p", "", "Nothing matches your search. Try a shorter word, such as “cap” or “denim”."),
        button("btn", "Back to the home page", () => showCategory("all"))
    );
    byId("product-grid").replaceChildren(empty);
}

// ---------- Product window ----------

let modalProduct = null;

function openModal(product) {
    modalProduct = product;
    byId("modal-img").src = product.img;
    byId("modal-img").alt = product.name;
    byId("modal-brand").textContent = product.brand;
    byId("modal-title").textContent = product.name;
    byId("modal-price").textContent = money(product.price);
    byId("modal-description").textContent = product.description;
    byId("size-error").textContent = "";
    byId("modal-sizes").hidden = !product.sizes;
    byId("try-button").hidden = !slots.some(slot => slot.items.includes(product));
    byId("size-options").replaceChildren(...(product.sizes || []).map(size => {
        const label = element("label", "", size);
        const input = element("input");
        input.type = "radio";
        input.name = "size";
        input.value = size;
        input.addEventListener("change", () => { byId("size-error").textContent = ""; });
        label.append(input);
        return label;
    }));
    byId("product-modal").showModal();
}

const chosenSize = () => new FormData(byId("modal-form")).get("size") || "";

function submitModal(event) {
    event.preventDefault();
    if (modalProduct.sizes && !chosenSize()) {
        byId("size-error").textContent = "Choose a size first.";
        return;
    }
    const size = chosenSize();
    byId("product-modal").close();
    addToCart(modalProduct, size);
    saveCart();
    showNotification(`${modalProduct.name} added to cart`);
}

// ---------- Cart ----------

let cart = loadCart();

// Only the id, size and quantity are saved. Prices always come from the product list.
function loadCart() {
    const saved = storage.read("cart");
    if (!Array.isArray(saved)) return [];
    return saved.flatMap(item => {
        const product = findProduct(item?.id);
        const qty = Math.floor(Number(item?.qty));
        const size = item?.size || "";
        const validSize = product && (product.sizes ? product.sizes.includes(size) : size === "");
        return validSize && qty > 0 ? [{ product, size, qty }] : [];
    });
}

function saveCart() {
    storage.write("cart", cart.map(({ product, size, qty }) => ({ id: product.id, size, qty })));
    drawCart();
}

function addToCart(product, size) {
    const existing = cart.find(item => item.product === product && item.size === size);
    if (existing) existing.qty += 1;
    else cart.push({ product, size, qty: 1 });
}

function addFitToCart(event) {
    event.preventDefault();
    slots.forEach(slot => addToCart(slot.product, slot.product.sizes ? slot.size : ""));
    saveCart();
    byId("cart-drawer").showModal();
}

function changeQty(item, change) {
    item.qty += change;
    if (item.qty < 1) cart = cart.filter(other => other !== item);
    saveCart();
}

function createCartItem(item) {
    const { product, size, qty } = item;
    const name = size ? `${product.name}, size ${size}` : product.name;
    const row = element("div", "cart-item");
    const picture = element("div", "cart-picture");
    picture.append(productImage(product));

    const details = element("div", "cart-details");
    details.append(element("h3", "", product.name), element("p", "", size ? `Size ${size}` : "One size"));

    const less = button("", "−", () => changeQty(item, -1));
    less.setAttribute("aria-label", `Remove one ${name}`);
    const more = button("", "+", () => changeQty(item, 1));
    more.setAttribute("aria-label", `Add one more ${name}`);
    const stepper = element("div", "stepper");
    stepper.append(less, element("span", "", qty), more);

    const remove = button("link-button", "Remove", () => changeQty(item, -item.qty));
    remove.setAttribute("aria-label", `Remove ${name}`);

    const controls = element("div", "cart-controls");
    controls.append(stepper, remove);
    row.append(picture, details, element("p", "cart-price", money(product.price * qty)), controls);
    return row;
}

function drawCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    byId("cart-count").textContent = count;
    byId("cart-button").setAttribute("aria-label", `Cart, ${count} ${count === 1 ? "item" : "items"}`);
    byId("cart-total").textContent = cart.reduce((sum, item) => sum + item.qty * item.product.price, 0).toFixed(2);
    byId("cart-summary").hidden = count === 0;

    if (count > 0) {
        byId("cart-items").replaceChildren(...cart.map(createCartItem));
        return;
    }

    const empty = element("div", "empty-state");
    empty.append(
        element("p", "", "Your cart is empty."),
        button("btn", "Build a fit", () => {
            byId("cart-drawer").close();
            showCategory("all");
        })
    );
    byId("cart-items").replaceChildren(empty);
}

function emptyCart(message) {
    cart = [];
    saveCart();
    byId("cart-drawer").close();
    showNotification(message);
}

// ---------- Start ----------

byId("category-nav").append(...catalog.map(category => {
    const item = button("", category.title, () => showCategory(category.id));
    item.dataset.category = category.id;
    return item;
}));

byId("new-release").append(...[puffer, ...allProducts.filter(p => p.isNew && p !== puffer)].map(createCard));

byId("category-tiles").append(...[
    ["shoes", "shoes-2"], ["shirt", "shirt-5"], ["pants", "pants-4"],
    ["cap", "cap-8"], ["jacket", "jacket-2"], ["accessory", "accessory-7"]
].map(([id, picture]) => createTile(catalog.find(c => c.id === id), picture)));

byId("shoe-row").append(...inCategory("shoes").map(createCard));
byId("shoes-back").addEventListener("click", () => byId("shoe-row").scrollBy({ left: -420, behavior: "smooth" }));
byId("shoes-next").addEventListener("click", () => byId("shoe-row").scrollBy({ left: 420, behavior: "smooth" }));

document.querySelector(".logo").addEventListener("click", () => showCategory("all"));
byId("login-form").addEventListener("submit", login);
byId("guest-button").addEventListener("click", enterStore);
document.querySelectorAll("[data-logout]").forEach(item => item.addEventListener("click", logout));
byId("nav-search").addEventListener("input", search);
byId("sort-products").addEventListener("change", drawPage);
byId("shuffle-button").addEventListener("click", shuffleFit);
byId("fit-form").addEventListener("submit", addFitToCart);
byId("modal-form").addEventListener("submit", submitModal);
byId("try-button").addEventListener("click", () => tryInFit(modalProduct, chosenSize()));
byId("cart-button").addEventListener("click", () => byId("cart-drawer").showModal());
byId("clear-button").addEventListener("click", () => emptyCart("Cart cleared"));
byId("checkout-button").addEventListener("click", () => emptyCart("Demo order placed. No payment was made."));

document.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    // A click on the dark area outside closes the window.
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
});

drawFit();
drawPage();
drawCart();
setStoreOpen(storage.read("isLoggedIn") === true);
