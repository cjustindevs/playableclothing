// The sign-in is only for the demo. A real store must check it on a server.
const LOGIN_USERNAME = "admin";
const LOGIN_PASSWORD = "1234";
const AUTH_STORAGE_KEY = "isLoggedIn";
const CART_STORAGE_KEY = "cart";
const PREVIEW_COUNT = 4;

const CLOTHING_SIZES = ["S", "M", "L", "XL"];
const SHOE_SIZES = ["7", "8", "9", "10", "11"];

const picture = name => `images/${name}-removebg-preview.png`;

// ---------- Products ----------

const jackets = [["1", 150], ["8", 129], ["3", 129], ["4", 129], ["7", 150], ["9", 129], ["6", 129], ["5", 129]]
    .map(([img, price], i) => ({
        name: `PLAYABLE Jacket ${i + 1}`,
        price,
        img: picture(`j${img}`),
        label: i >= 4 ? "New release" : "",
        sizes: CLOTHING_SIZES,
        description: "This jacket offers unmatched warmth, premium insulation, and timeless street-style appeal. It is crafted for all-weather comfort and durability with a sleek modern cut."
    }));

const exclusiveProduct = {
    name: "PLAYABLE Puffer Jacket",
    price: 499,
    img: picture("hhe"),
    sizes: CLOTHING_SIZES,
    description: "Stay warm and stylish with this puffer hoodie, designed with a thick, insulated build to keep you cozy during colder days. Featuring a comfortable hood and a sleek, modern fit, it's perfect for both outdoor adventures and casual streetwear looks."
};

const productData = [
    {
        title: "Featured Products",
        homeOnly: true,
        products: jackets.slice(4)
    },
    {
        title: "PLAYABLE Caps",
        menu: "Caps",
        products: ["cap6", "cap1", "cap2", "cap3", "cap4", "cap5", "cap7", "cap8.1"].map((img, i) => ({
            name: `PLAYABLE Cap V${i + 1}`,
            price: i === 0 ? 150 : 129,
            img: picture(img),
            description: "This cap completes your outfit with bold urban flair, breathable fabric, and adjustable fit, making it perfect for casual and active wear."
        }))
    },
    {
        title: "PLAYABLE Shirts",
        menu: "Shirts",
        products: [
            "shirt1.1", "1.1", "2.2", "3.3", "shirt3", "4.4", "5.5", "5", "7.7", "1.1.1", "2.2.2", "3.3.3"
        ].map((img, i) => ({
            name: `PLAYABLE Shirt ${i + 1}`,
            price: [0, 4, 8].includes(i) ? 150 : 129,
            img: picture(img),
            sizes: CLOTHING_SIZES,
            description: "This shirt blends high-quality cotton with expressive prints, offering day-long comfort and bold personality for those who dare to stand out."
        }))
    },
    {
        title: "PLAYABLE Jackets",
        menu: "Jackets",
        products: [...jackets]
    },
    {
        title: "PLAYABLE Pants",
        menu: "Pants",
        products: [10, 11, 3, 4, 5, 12, 13, 14].map((img, i) => ({
            name: `PLAYABLE Denim V${i + 1}`,
            price: i === 0 ? 150 : 129,
            img: picture(`p${img}`),
            sizes: CLOTHING_SIZES,
            description: "This pair of pants merges rugged function with street-ready styling, providing both stretch mobility and durable construction."
        }))
    },
    {
        title: "KILLWINNER Shoes",
        menu: "Shoes",
        products: [1, 2, 3, 4, 9, 10, 7, 8].map((img, i) => ({
            name: `KILLWINNER Shoe V${i + 1}`,
            price: i === 0 ? 150 : 129,
            img: picture(`s${img}`),
            sizes: SHOE_SIZES,
            description: "This pair of shoes delivers next-level cushioning, standout sole traction, and a minimalist silhouette ideal for urban exploration or downtime."
        }))
    },
    {
        title: "UNKNWN Accessories",
        menu: "Accessories",
        products: [1, 2, 3, 4, 15, 14, 9, 8].map((img, i) => ({
            name: `UNKNWN Accessories ${i + 1}`,
            price: i === 0 ? 150 : 129,
            img: picture(`r${img}`),
            description: "This accessory adds detail-driven style and functional edge, designed to complement and elevate your outfit."
        }))
    }
];

const allProducts = [exclusiveProduct, ...productData.filter(s => !s.homeOnly).flatMap(s => s.products)];

// ---------- Helpers ----------

const byId = id => document.getElementById(id);
const money = amount => `$${amount.toFixed(2)}`;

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

// Private browsing can block storage. The store still works without it.
function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorage(key, value) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch {
        // Keep the value for this visit only.
    }
}

let notificationTimer;

function showNotification(message) {
    const box = byId("notification");
    box.textContent = message;
    // Showing it again keeps it above an open window.
    if (box.hidePopover && box.matches(":popover-open")) box.hidePopover();
    if (box.showPopover) box.showPopover();
    clearTimeout(notificationTimer);
    notificationTimer = setTimeout(() => box.hidePopover && box.hidePopover(), 2500);
}

// ---------- Sign in ----------

function login(event) {
    event.preventDefault();
    const correct = byId("username").value.trim() === LOGIN_USERNAME
        && byId("password").value.trim() === LOGIN_PASSWORD;

    if (!correct) {
        byId("login-error").textContent = "Wrong username or password. Try admin and 1234.";
        return;
    }

    byId("login-error").textContent = "";
    byId("password").value = "";
    writeStorage(AUTH_STORAGE_KEY, "true");
    setAuthenticatedView(true);
}

function logout() {
    writeStorage(AUTH_STORAGE_KEY, null);
    setAuthenticatedView(false);
    byId("username").focus();
}

function setAuthenticatedView(isLoggedIn) {
    byId("login-page").hidden = isLoggedIn;
    byId("main-content").hidden = !isLoggedIn;
    window.scrollTo(0, 0);
}

// ---------- Product list ----------

let currentCategory = "all";
let currentSearch = "";
let currentSort = "default";

const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "name-asc": (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })
};

function getVisibleSections() {
    const isHome = currentCategory === "all" && !currentSearch;

    return productData
        .filter(section => currentCategory === "all" ? (isHome || !section.homeOnly) : section.title === currentCategory)
        .map(section => {
            const words = `${section.title} `.toLowerCase();
            const products = section.products
                .filter(product => (words + product.name).toLowerCase().includes(currentSearch));
            if (sorters[currentSort]) products.sort(sorters[currentSort]);
            return { ...section, products };
        })
        .filter(section => section.products.length > 0);
}

function createProductCard(product) {
    const card = element("article", "product");

    const open = button("product-picture", undefined, () => openModal(product));
    open.setAttribute("aria-label", `View ${product.name}`);
    const image = element("img");
    image.src = product.img;
    image.alt = "";
    image.loading = "lazy";
    open.append(image);
    if (product.label) open.append(element("span", "badge", product.label));

    const add = product.sizes
        ? button("add-button", "Choose a size", () => openModal(product))
        : button("add-button", "Add to cart", () => addToCart(product));
    add.setAttribute("aria-label", `${add.textContent}: ${product.name}`);

    card.append(open, element("h3", "", product.name), element("p", "price", money(product.price)), add);
    return card;
}

function createSection(section, isPreview) {
    const container = element("section", "product-category");
    const head = element("div", "category-head");
    head.append(element("h2", "", section.title));

    const products = isPreview ? section.products.slice(0, PREVIEW_COUNT) : section.products;
    if (isPreview && !section.homeOnly) {
        const all = button("text-button", `View all ${section.products.length}`, () => selectCategory(section.title));
        all.setAttribute("aria-label", `View all ${section.products.length} ${section.title}`);
        head.append(all);
    }

    const grid = element("div", isPreview ? "grid is-preview" : "grid");
    grid.append(...products.map(createProductCard));
    container.append(head, grid);
    return container;
}

function createExclusive() {
    const section = element("section", "exclusive");
    const image = element("img");
    image.src = exclusiveProduct.img;
    image.alt = "Back view of the PLAYABLE Puffer Jacket";
    const text = element("div");
    text.append(
        element("h2", "", "PLAYABLE Puffer Jacket"),
        element("p", "", exclusiveProduct.description),
        element("p", "price", `${money(exclusiveProduct.price)}, limited stocks`),
        button("btn", "Choose a size", () => openModal(exclusiveProduct))
    );
    section.append(image, text);
    return section;
}

function createNoResults() {
    const box = element("div", "empty-state");
    box.append(
        element("h2", "", "No products match your search"),
        element("p", "", "Try a shorter word, such as “cap” or “denim”."),
        button("btn", "Show all products", () => selectCategory("all"))
    );
    return box;
}

function render() {
    const isHome = currentCategory === "all" && !currentSearch;
    const sections = getVisibleSections();
    const list = byId("product-sections");

    byId("homepage-banner").hidden = !isHome;
    byId("result-count").textContent = isHome
        ? `${allProducts.length} products`
        : `${sections.reduce((sum, section) => sum + section.products.length, 0)} products found`;

    document.querySelectorAll("#category-nav button").forEach(item => {
        item.setAttribute("aria-current", String(!currentSearch && item.dataset.category === currentCategory));
    });

    list.replaceChildren();
    if (sections.length === 0) {
        list.append(createNoResults());
        return;
    }

    sections.forEach(section => {
        list.append(createSection(section, isHome));
        if (section.homeOnly) list.append(createExclusive());
    });
}

function selectCategory(category) {
    currentCategory = category;
    currentSearch = "";
    byId("nav-search").value = "";
    render();
    window.scrollTo(0, 0);
}

function search() {
    currentSearch = byId("nav-search").value.toLowerCase().trim();
    currentCategory = "all";
    render();
    window.scrollTo(0, 0);
}

// ---------- Product window ----------

let modalProduct = null;

function openModal(product) {
    modalProduct = product;
    byId("modal-img").src = product.img;
    byId("modal-img").alt = product.name;
    byId("modal-title").textContent = product.name;
    byId("modal-price").textContent = money(product.price);
    byId("modal-description").textContent = product.description;
    byId("size-error").textContent = "";
    byId("modal-sizes").hidden = !product.sizes;
    byId("size-options").replaceChildren(...(product.sizes || []).map(size => {
        const label = element("label", "", size);
        const input = element("input");
        input.type = "radio";
        input.name = "size";
        input.value = size;
        label.append(input);
        return label;
    }));
    byId("product-modal").showModal();
}

function submitModal(event) {
    event.preventDefault();
    const size = new FormData(event.target).get("size") || "";

    if (modalProduct.sizes && !size) {
        byId("size-error").textContent = "Choose a size first.";
        return;
    }

    byId("product-modal").close();
    addToCart(modalProduct, size);
}

// ---------- Cart ----------

let cart = loadCart();

// Only the name, size and quantity are saved. Prices come from the product list.
function loadCart() {
    try {
        const saved = JSON.parse(readStorage(CART_STORAGE_KEY)) || [];
        return saved.flatMap(item => {
            const product = allProducts.find(p => p.name === item.name);
            const qty = Math.floor(Number(item.qty));
            const size = item.size || "";
            const validSize = product && (product.sizes ? product.sizes.includes(size) : size === "");
            return validSize && qty > 0 ? [{ product, size, qty }] : [];
        });
    } catch {
        return [];
    }
}

function saveCart() {
    writeStorage(CART_STORAGE_KEY, JSON.stringify(cart.map(({ product, size, qty }) => ({ name: product.name, size, qty }))));
    renderCart();
}

function addToCart(product, size = "") {
    const existing = cart.find(item => item.product === product && item.size === size);
    if (existing) existing.qty += 1;
    else cart.push({ product, size, qty: 1 });
    saveCart();
    showNotification(`${product.name}${size ? `, size ${size},` : ""} added to cart`);
}

function changeQty(item, change) {
    item.qty += change;
    if (item.qty < 1) cart = cart.filter(other => other !== item);
    saveCart();
}

function createCartItem(item) {
    const { product, size, qty } = item;
    const row = element("div", "cart-item");
    const image = element("img");
    image.src = product.img;
    image.alt = "";

    const details = element("div");
    details.append(element("h3", "", product.name));
    if (size) details.append(element("p", "", `Size ${size}`));

    const name = `${product.name}${size ? ` size ${size}` : ""}`;
    const less = button("", "−", () => changeQty(item, -1));
    less.setAttribute("aria-label", `Remove one ${name}`);
    const more = button("", "+", () => changeQty(item, 1));
    more.setAttribute("aria-label", `Add one more ${name}`);
    const stepper = element("div", "stepper");
    stepper.append(less, element("span", "", qty), more);

    const remove = button("text-button", "Remove", () => changeQty(item, -item.qty));
    remove.setAttribute("aria-label", `Remove ${name}`);

    const controls = element("div", "cart-controls");
    controls.append(stepper, remove);
    row.append(image, details, element("p", "price", money(product.price * qty)), controls);
    return row;
}

function renderCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cart.reduce((sum, item) => sum + item.qty * item.product.price, 0);

    byId("cart-count").textContent = count;
    byId("cart-button").setAttribute("aria-label", `Cart, ${count} ${count === 1 ? "item" : "items"}`);
    byId("cart-total").textContent = total.toFixed(2);
    byId("cart-summary").hidden = count === 0;

    if (count > 0) {
        byId("cart-items").replaceChildren(...cart.map(createCartItem));
        return;
    }

    const empty = element("div", "empty-state");
    empty.append(
        element("p", "", "Your cart is empty."),
        button("btn", "Browse products", () => byId("cart-drawer").close())
    );
    byId("cart-items").replaceChildren(empty);
}

function emptyCart(message) {
    cart = [];
    saveCart();
    showNotification(message);
}

// ---------- Start ----------

const categoryNav = byId("category-nav");
categoryNav.append(
    ...[{ title: "all", menu: "All" }, ...productData.filter(section => section.menu)].map(section => {
        const item = button("", section.menu, () => selectCategory(section.title));
        item.dataset.category = section.title;
        return item;
    })
);

document.querySelector(".logo").addEventListener("click", () => selectCategory("all"));
byId("login-form").addEventListener("submit", login);
document.querySelectorAll("[data-logout]").forEach(item => item.addEventListener("click", logout));
byId("nav-search").addEventListener("input", search);
byId("shop-button").addEventListener("click", () => byId("shop").scrollIntoView());
byId("sort-products").addEventListener("change", event => {
    currentSort = event.target.value;
    render();
});
byId("modal-form").addEventListener("submit", submitModal);
byId("cart-button").addEventListener("click", () => byId("cart-drawer").showModal());
byId("clear-button").addEventListener("click", () => emptyCart("Cart cleared"));
byId("checkout-button").addEventListener("click", () => {
    byId("cart-drawer").close();
    emptyCart("Demo order placed. No payment was made.");
});

document.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    // A click on the dark area outside closes the window.
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
});

render();
renderCart();
setAuthenticatedView(readStorage(AUTH_STORAGE_KEY) === "true");
