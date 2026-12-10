
const $ = (selector) => document.querySelector(selector);

let products = [];
let currentUser = null;
let authMode = "login";

let favourites = JSON.parse(
    localStorage.getItem("localloop-favorites") || "[]"
);

let showingFavourites = false;

const productGrid = $("#productGrid");
const countLabel = $("#count");
const searchInput = $("#search");
const categoryFilter = $("#category");
const sortSelect = $("#sort");

const authForm = $("#authForm");
const authName = $("#authName");
const authNameLabel = $("#authNameLabel");
const authEmail = $("#authEmail");
const authPassword = $("#authPassword");
const authSubmit = $("#authSubmit");
const authMessage = $("#authMessage");

const loginTab = $("#loginTab");
const signupTab = $("#signupTab");
const userPanel = $("#userPanel");
const welcomeUser = $("#welcomeUser");
const logoutButton = $("#logoutButton");

const productForm = $("#productForm");
const formMessage = $("#formMessage");
const publishButton = $("#publishButton");

const sellerFormCard = $(".seller-form-card");
const sellerLoginPrompt = $("#sellerLoginPrompt");

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function safeImageURL(value) {
    try {
        const url = new URL(value, window.location.href);

        if (url.protocol === "https:" || url.protocol === "http:") {
            return url.href;
        }

        return "";
    } catch {
        return "";
    }
}

function formatPrice(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}

function saveFavourites() {
    localStorage.setItem(
        "localloop-favorites",
        JSON.stringify(favourites)
    );
}

// -------------------- DEMO PRODUCTS --------------------

const demoProducts = [
    {
        id: "demo-1",
        name: "Wireless Headphones",
        price: 1299,
        category: "Electronics",
        seller: "Demo Seller",
        email: "seller@example.com",
        description: "Comfortable wireless headphones for everyday listening.",
        image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
        created_at: "2026-01-03"
    },
    {
        id: "demo-2",
        name: "Everyday Backpack",
        price: 899,
        category: "Fashion",
        seller: "Demo Seller",
        email: "seller@example.com",
        description: "A practical backpack for your daily essentials.",
        image_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
        created_at: "2026-01-02"
    },
    {
        id: "demo-3",
        name: "Classic Wrist Watch",
        price: 1599,
        category: "Fashion",
        seller: "Demo Seller",
        email: "seller@example.com",
        description: "A simple everyday watch with a timeless look.",
        image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
        created_at: "2026-01-01"
    },
    {
        id: "demo-4",
        name: "Ceramic Coffee Mug",
        price: 299,
        category: "Home",
        seller: "Demo Seller",
        email: "seller@example.com",
        description: "A ceramic mug for your tea or coffee break.",
        image_url: "https://images.unsplash.com/photo-1514228742587-6b1558f?auto=format&fit=crop&w=900&q=80",
        created_at: "2025-12-30"
    },
    {
        id: "demo-5",
        name: "Reading Book",
        price: 250,
        category: "Books",
        seller: "Demo Seller",
        email: "seller@example.com",
        description: "A pre-loved book in good reading condition.",
        image_url: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80",
        created_at: "2025-12-29"
    },
    {
        id: "demo-6",
        name: "Sports Sneakers",
        price: 1199,
        category: "Sports",
        seller: "Demo Seller",
        email: "seller@example.com",
        description: "Comfortable sneakers for everyday activities.",
        image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
        created_at: "2025-12-28"
    }
];

// -------------------- DISPLAY PRODUCTS --------------------

function renderProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;

    let visible = products.filter(product => {
        const searchable = [
            product.name,
            product.category,
            product.seller,
            product.description
        ].join(" ").toLowerCase();

        const matchesQuery = searchable.includes(query);

        const matchesCategory =
            category === "all" || product.category === category;

        const matchesFavourite =
            !showingFavourites ||
            favourites.includes(String(product.id));

        return matchesQuery && matchesCategory && matchesFavourite;
    });

    switch (sortSelect.value) {
        case "price-low":
            visible.sort((a, b) => Number(a.price) - Number(b.price));
            break;

        case "price-high":
            visible.sort((a, b) => Number(b.price) - Number(a.price));
            break;

        case "name":
            visible.sort((a, b) => a.name.localeCompare(b.name));
            break;

        default:
            visible.sort(
                (a, b) =>
                    new Date(b.created_at || 0) -
                    new Date(a.created_at || 0)
            );
    }

    countLabel.textContent =
        `${visible.length} product${visible.length === 1 ? "" : "s"}`;

    if (visible.length === 0) {
        productGrid.innerHTML = `
            <div class="empty-state">
                <h3>No products found</h3>
                <p>Try another search or category.</p>
            </div>
        `;
        return;
    }

    productGrid.innerHTML = visible.map(product => {
        const id = String(product.id);
        const isFavourite = favourites.includes(id);
        const image = safeImageURL(product.image_url);

        const subject = encodeURIComponent(
            `I am interested in ${product.name}`
        );

        const body = encodeURIComponent(
            `Hello ${product.seller},\n\nI am interested in your product "${product.name}". Is it still available?\n\nThank you.`
        );

        return `
            <article class="product-card">

                <div class="product-image-wrap">

                    ${
                        image
                        ? `<img class="product-image"
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(product.name)}"
                            loading="lazy">`
                        : `<div class="image-placeholder">📦</div>`
                    }

                    <span class="category-tag">
                        ${escapeHTML(product.category)}
                    </span>

                    <button
                        class="favourite-button ${isFavourite ? "is-favourite" : ""}"
                        type="button"
                        data-favourite="${escapeHTML(id)}"
                        aria-label="Toggle favourite">
                        ${isFavourite ? "♥" : "♡"}
                    </button>
                </div>

                <div class="product-info">

                    <div class="product-title-row">
                        <h3>${escapeHTML(product.name)}</h3>
                        <strong>${formatPrice(product.price)}</strong>
                    </div>

                    <p class="product-description">
                        ${escapeHTML(product.description || "Contact the seller for details.")}
                    </p>

                    <div class="seller-line">
                        <span>Seller</span>
                        <strong>${escapeHTML(product.seller)}</strong>
                    </div>

                    <a
                        class="contact-button"
                        href="mailto:${encodeURIComponent(product.email || "")}?subject=${subject}&body=${body}">
                        Contact Seller ↗
                    </a>

                </div>
            </article>
        `;
    }).join("");
}

// -------------------- LOAD FROM SUPABASE --------------------

async function loadProducts() {
    productGrid.innerHTML =
        `<div class="loading-state">Loading marketplace...</div>`;

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        productGrid.innerHTML = `
            <div class="empty-state">
                <h3>Could not load products</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
        countLabel.textContent = "Connection issue";
        return;
    }

    products = data && data.length ? data : demoProducts;

    renderProducts();
}

// Favourite buttons
productGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-favourite]");

    if (!button) return;

    const id = button.dataset.favourite;

    if (favourites.includes(id)) {
        favourites = favourites.filter(item => item !== id);
    } else {
        favourites.push(id);
    }

    saveFavourites();
    renderProducts();
});

// Search, category and sorting
[searchInput, categoryFilter, sortSelect].forEach(element => {
    element.addEventListener("input", renderProducts);
    element.addEventListener("change", renderProducts);
});

// Show all products
$("#allProducts").addEventListener("click", () => {
    showingFavourites = false;

    $("#allProducts").classList.add("active");
    $("#showFavorites").classList.remove("active");

    renderProducts();
});

// Show favourites
$("#showFavorites").addEventListener("click", () => {
    showingFavourites = true;

    $("#showFavorites").classList.add("active");
    $("#allProducts").classList.remove("active");

    renderProducts();
});

// -------------------- LOGIN AND SIGNUP --------------------

function setAuthMode(mode) {
    authMode = mode;

    const isSignup = mode === "signup";

    authName.hidden = !isSignup;
    authNameLabel.hidden = !isSignup;
    authName.required = isSignup;

    authPassword.autocomplete =
        isSignup ? "new-password" : "current-password";

    authSubmit.textContent =
        isSignup ? "Create Account" : "Login";

    loginTab.classList.toggle("active", !isSignup);
    signupTab.classList.toggle("active", isSignup);

    authMessage.textContent = "";
}

loginTab.addEventListener("click", () => {
    setAuthMode("login");
});

signupTab.addEventListener("click", () => {
    setAuthMode("signup");
});

// Update account and seller interface
function updateAccountUI(user) {
    currentUser = user;

    const loggedIn = Boolean(user);

    authForm.hidden = loggedIn;
    userPanel.hidden = !loggedIn;

    sellerFormCard.hidden = !loggedIn;
    sellerLoginPrompt.hidden = loggedIn;

    if (loggedIn) {
        const displayName =
            user.user_metadata?.full_name || user.email || "User";

        welcomeUser.textContent = `Welcome, ${displayName}!`;

        $("#seller").value =
            user.user_metadata?.full_name || "";

        $("#email").value = user.email || "";

    } else {
        $("#seller").value = "";
        $("#email").value = "";
    }
}

// Submit login or signup
authForm.addEventListener("submit", async event => {
    event.preventDefault();

    authMessage.textContent = "";

    const email = authEmail.value.trim();
    const password = authPassword.value;
    const name = authName.value.trim();

    authSubmit.disabled = true;
    authSubmit.textContent = "Please wait...";

    try {
        if (authMode === "signup") {

            if (!name) {
                throw new Error("Please enter your name.");
            }

            const { data, error } =
                await supabaseClient.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: name
                        }
                    }
                });

            if (error) throw error;

            if (data.session) {
                authMessage.textContent =
                    "Account created successfully. You are logged in.";
            } else {
                authMessage.textContent =
                    "Account created. Check your email to confirm your account before logging in.";
            }

        } else {

            const { error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            authMessage.textContent = "Login successful.";
        }

        authForm.reset();

    } catch (error) {
        authMessage.textContent =
            error.message || "Authentication failed.";
    } finally {
        authSubmit.disabled = false;

        authSubmit.textContent =
            authMode === "signup" ? "Create Account" : "Login";
    }
});

// Logout
logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    const { error } = await supabaseClient.auth.signOut();

    logoutButton.disabled = false;

    authMessage.textContent =
        error ? error.message : "You have logged out.";

    if (!error) {
        setAuthMode("login");
    }
});

// Restore login session after page refresh
async function initializeAuthentication() {
    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        authMessage.textContent = error.message;
        return;
    }

    updateAccountUI(data.session?.user || null);

    supabaseClient.auth.onAuthStateChange((_event, session) => {
        updateAccountUI(session?.user || null);
    });
}

// -------------------- PUBLISH PRODUCT --------------------

productForm.addEventListener("submit", async event => {
    event.preventDefault();

    formMessage.textContent = "";

    if (!currentUser) {
        formMessage.textContent =
            "Please log in before publishing a product.";

        $("#account").scrollIntoView({ behavior: "smooth" });
        return;
    }

    const name = $("#name").value.trim();
    const price = Number($("#price").value);
    const category = $("#newCategory").value;
    const seller = $("#seller").value.trim();
    const email = $("#email").value.trim();
    const file = $("#image").files[0];
    const description = $("#description").value.trim();

    if (!file) {
        formMessage.textContent = "Please choose an image.";
        return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        formMessage.textContent =
            "Only JPG, PNG and WEBP images are allowed.";
        return;
    }

    if (file.size > 1024 * 1024) {
        formMessage.textContent =
            "Image must be 1 MB or smaller.";
        return;
    }

    if (!Number.isFinite(price) || price <= 0) {
        formMessage.textContent =
            "Enter a valid price greater than zero.";
        return;
    }

    publishButton.disabled = true;
    publishButton.textContent = "Uploading...";

    let uploadedPath = null;

    try {
        const extension =
            file.name.split(".").pop().toLowerCase();

        const safeExtension =
            ["jpg", "jpeg", "png", "webp"].includes(extension)
                ? extension
                : "jpg";

        const filePath =
            `${currentUser.id}/${crypto.randomUUID()}.${safeExtension}`;

        const { error: uploadError } =
            await supabaseClient.storage
                .from("product-images")
                .upload(filePath, file, {
                    contentType: file.type,
                    upsert: false
                });

        if (uploadError) throw uploadError;

        uploadedPath = filePath;

        const { data: publicURLData } =
            supabaseClient.storage
                .from("product-images")
                .getPublicUrl(filePath);

        const newProduct = {
            name,
            price,
            category,
            seller,
            email,
            description,
            image_url: publicURLData.publicUrl,
            seller_id: currentUser.id
        };

        const { error: insertError } =
            await supabaseClient
                .from("products")
                .insert([newProduct]);

        if (insertError) throw insertError;

        formMessage.textContent =
            "Product published successfully!";

        productForm.reset();

        $("#seller").value =
            currentUser.user_metadata?.full_name || "";

        $("#email").value = currentUser.email || "";

        await loadProducts();

        $("#buyers").scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        console.error(error);

        formMessage.textContent =
            error.message || "Could not publish product.";

        // Remove an uploaded image if the database insert failed.
        if (uploadedPath) {
            const { error: cleanupError } =
                await supabaseClient.storage
                    .from("product-images")
                    .remove([uploadedPath]);

            if (cleanupError) {
                console.warn("Image cleanup failed:", cleanupError.message);
            }
        }

    } finally {
        publishButton.disabled = false;
        publishButton.textContent = "Publish Product";
    }
});

// -------------------- MOBILE MENU --------------------

$("#menuToggle").addEventListener("click", () => {
    const nav = $("#mainNav");
    const isOpen = nav.classList.toggle("nav-open");

    $("#menuToggle").setAttribute(
        "aria-expanded",
        String(isOpen)
    );
});

$("#mainNav").addEventListener("click", event => {
    if (event.target.tagName === "A") {
        $("#mainNav").classList.remove("nav-open");

        $("#menuToggle").setAttribute(
            "aria-expanded",
            "false"
        );
    }
});

// -------------------- INITIALIZE WEBSITE --------------------

$("#year").textContent = new Date().getFullYear();

updateAccountUI(null);
initializeAuthentication();
loadProducts();
