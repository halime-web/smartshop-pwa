const API_URL = "https://dummyjson.com/products?limit=20";

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");

const detailView = document.getElementById("detailView");
const productDetail = document.getElementById("productDetail");
const backBtn = document.getElementById("backBtn");

let products = [];
async function fetchProducts() {

    message.textContent = "Ürünler yükleniyor...";
    refreshBtn.disabled = true;

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("API bağlantı hatası");
        }

        const data = await response.json();

        products = data.products;

        renderProducts(products);

        message.textContent =
            `${products.length} ürün yüklendi.`;

    } catch (error) {

        console.error(error);

        message.textContent =
            "Ürünler yüklenemedi. İnternet bağlantınızı kontrol ediniz.";

    } finally {

        refreshBtn.disabled = false;

    }

}
function renderProducts(productArray) {

    productList.replaceChildren();

    if (productArray.length === 0) {

        message.textContent = "Ürün bulunamadı.";

        return;

    }

    productArray.forEach(function (product) {

        const card = document.createElement("article");

        card.className = "product-card";

        const image = document.createElement("img");

        image.src = product.thumbnail;
        image.alt = product.title;

        const title = document.createElement("h3");

        title.textContent = product.title;

        const category = document.createElement("span");

        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");

        price.className = "price";
        price.textContent = `$${product.price.toFixed(2)}`;

        const button = document.createElement("button");

        button.textContent = "İncele";

        button.addEventListener("click", function () {

            showProductDetail(product.id);

        });

        card.append(image, title, category, price, button);

        productList.appendChild(card);

    });

}
searchInput.addEventListener("input", function () {

    const searchText = searchInput.value
        .trim()
        .toLocaleLowerCase("tr-TR");

    const filteredProducts = products.filter(function (product) {

        return product.title
            .toLocaleLowerCase("tr-TR")
            .includes(searchText);

    });

    message.textContent =
        `${filteredProducts.length} ürün bulundu.`;

    renderProducts(filteredProducts);

});
function showProductDetail(productId) {

    const product = products.find(function (item) {

        return item.id === productId;

    });

    if (!product) {
        return;
    }

    productList.hidden = true;
    detailView.hidden = false;

    document.querySelector(".search-area").hidden = true;

    message.hidden = true;

    productDetail.replaceChildren();

    const image = document.createElement("img");
    image.src = product.thumbnail;
    image.alt = product.title;

    const title = document.createElement("h2");
    title.textContent = product.title;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `$${product.price.toFixed(2)}`;

    const description = document.createElement("p");
    description.textContent = product.description;

    const category = document.createElement("p");
    category.textContent = `Kategori: ${product.category}`;

    const rating = document.createElement("p");
    rating.textContent = `Puan: ${product.rating} / 5`;

    const stock = document.createElement("p");
    stock.textContent = `Stok: ${product.stock}`;

    productDetail.append(
        image,
        title,
        price,
        description,
        category,
        rating,
        stock
    );

    window.scrollTo(0, 0);

}
backBtn.addEventListener("click", function () {

    detailView.hidden = true;
    productList.hidden = false;

    document.querySelector(".search-area").hidden = false;

    message.hidden = false;

});

refreshBtn.addEventListener("click", function () {

    searchInput.value = "";

    fetchProducts();

});
if ("serviceWorker" in navigator) {

    window.addEventListener("load", async function () {

        try {

            const registration =
                await navigator.serviceWorker.register("./sw.js");

            console.log(
                "Service Worker kaydedildi:",
                registration.scope
            );

        } catch (error) {

            console.error(
                "Service Worker kayıt hatası:",
                error
            );

        }

    });

}
const connectionStatus =
    document.getElementById("connectionStatus");

function updateConnectionStatus() {

    if (navigator.onLine) {

        connectionStatus.textContent =
            "● Çevrim içi";

        connectionStatus.className =
            "status online";

    } else {

        connectionStatus.textContent =
            "● Çevrim dışı - Kayıtlı veriler görüntüleniyor.";

        connectionStatus.className =
            "status offline";

    }

}

window.addEventListener(
    "online",
    updateConnectionStatus
);

window.addEventListener(
    "offline",
    updateConnectionStatus
);

updateConnectionStatus();
const installBtn =
    document.getElementById("installBtn");

let deferredPrompt = null;

window.addEventListener(
    "beforeinstallprompt",
    function (event) {

        event.preventDefault();

        deferredPrompt = event;

        installBtn.hidden = false;

    }
);

installBtn.addEventListener("click", async function () {

    if (!deferredPrompt) {
        return;
    }

    await deferredPrompt.prompt();

    const result = await deferredPrompt.userChoice;

    if (result.outcome === "accepted") {

        console.log("Kullanıcı yüklemeyi kabul etti.");

    } else {

        console.log("Kullanıcı yüklemeyi reddetti.");

    }

    deferredPrompt = null;

    installBtn.hidden = true;

});

window.addEventListener("appinstalled", function () {

    installBtn.hidden = true;

    deferredPrompt = null;

    console.log("SmartShop uygulaması yüklendi.");

});

fetchProducts();

