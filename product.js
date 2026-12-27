
// ========================================
// ESO STORE - PRODUCT DETAILS
// ========================================

document.addEventListener("DOMContentLoaded", () => {

  const WHATSAPP_NUMBER = "201030464217";

  // PRODUCT DATA
  // Temporary data until the admin dashboard is connected.

  const products = {

    "boot-1": {
      name: "Boots",
      price: 0,
      image: "images/boots/boot-1.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Burgundy", hex: "#800020" },
        { name: "Black", hex: "#000000" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "boot-2": {
      name: "Boots",
      price: 0,
      image: "images/boots/boot-2.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Burgundy", hex: "#800020" },
        { name: "Black", hex: "#000000" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "heel-1": {
      name: "Heels",
      price: 0,
      image: "images/heels/heel-1.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Burgundy", hex: "#800020" },
        { name: "Black", hex: "#000000" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "heel-2": {
      name: "Heels",
      price: 0,
      image: "images/heels/heel-2.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Burgundy", hex: "#800020" },
        { name: "Black", hex: "#000000" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "bag-1": {
      name: "Bag",
      price: 0,
      image: "images/bags/bag-1.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Burgundy", hex: "#800020" },
        { name: "Black", hex: "#000000" }
      ],
      sizes: [],
      hasSize: false
    },

    "shoes-1": {
      name: "Shoes",
      price: 0,
      image: "images/shoes/shoes-1.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Beige", hex: "#D9C5AD" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "slipper-1": {
      name: "Slipper",
      price: 0,
      image: "images/slippers/slipper-1.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Black", hex: "#000000" },
        { name: "Beige", hex: "#D9C5AD" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "slipper-2": {
      name: "Slipper",
      price: 0,
      image: "images/slippers/slipper-2.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Black", hex: "#000000" },
        { name: "Beige", hex: "#D9C5AD" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    },

    "half-boot-1": {
      name: "Half Boot",
      price: 0,
      image: "images/half-boots/half-boot-1.jpg",
      description: "Discover this elegant design from ESO STORE.",
      colors: [
        { name: "Black", hex: "#000000" }
      ],
      sizes: [36, 37, 38, 39, 40, 41],
      hasSize: true
    }

  };

  // GET PRODUCT ID FROM URL

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  const product = products[productId];

  // PAGE ELEMENTS

  const productImage = document.getElementById("productImage");
  const productName = document.getElementById("productName");
  const productPrice = document.getElementById("productPrice");
  const productDescription = document.getElementById("productDescription");

  const colorOptions = document.getElementById("colorOptions");
  const sizeOptions = document.getElementById("sizeOptions");

  const colorSection = document.getElementById("colorSection");
  const sizeSection = document.getElementById("sizeSection");

  const selectedColorText = document.getElementById("selectedColorText");
  const selectedSizeText = document.getElementById("selectedSizeText");

  const breadcrumbProduct = document.getElementById("breadcrumbProduct");
  const orderButton = document.getElementById("orderButton");

  let selectedColor = null;
  let selectedSize = null;

  // CHECK PRODUCT

  if (!product) {
    document.querySelector(".product-details").innerHTML = `
      <div class="product-not-found">
        <h2>Product Not Found</h2>
        <p>Please return to our shop and choose a product.</p>
        <a href="index.html">Back To Shop</a>
      </div>
    `;
    return;
  }

  // DISPLAY PRODUCT INFORMATION

  productImage.src = product.image;
  productImage.alt = product.name;

  productName.textContent = product.name;

  productPrice.textContent =
    product.price > 0 ? `${product.price} EGP` : "Price available soon";

  productDescription.textContent = product.description;

  breadcrumbProduct.textContent = product.name;

  document.title = `${product.name} | ESO STORE`;

  // DISPLAY COLORS

  if (product.colors.length === 0) {
    colorSection.style.display = "none";
  } else {

    product.colors.forEach((color) => {

      const button = document.createElement("button");

      button.type = "button";
      button.className = "color-swatch";
      button.title = color.name;
      button.setAttribute("aria-label", color.name);

      const circle = document.createElement("span");
      circle.style.backgroundColor = color.hex;

      button.appendChild(circle);

      button.addEventListener("click", () => {

        document.querySelectorAll(".color-swatch").forEach((item) => {
          item.classList.remove("active");
        });

        button.classList.add("active");

        selectedColor = color.name;

        selectedColorText.textContent = `Selected Color: ${color.name}`;

      });

      colorOptions.appendChild(button);

    });

  }

  // DISPLAY SIZES

  if (!product.hasSize) {
    sizeSection.style.display = "none";
  } else {

    product.sizes.forEach((size) => {

      const button = document.createElement("button");

      button.type = "button";
      button.className = "size-button";
      button.textContent = size;

      button.addEventListener("click", () => {

        document.querySelectorAll(".size-button").forEach((item) => {
          item.classList.remove("active");
        });

        button.classList.add("active");

        selectedSize = size;

        selectedSizeText.textContent = `Selected Size: ${size}`;

      });

      sizeOptions.appendChild(button);

    });

  }

  // WHATSAPP ORDER

  orderButton.addEventListener("click", () => {

    if (product.colors.length > 0 && !selectedColor) {
      alert("Please select a color first.");
      return;
    }

    if (product.hasSize && !selectedSize) {
      alert("Please select a size first.");
      return;
    }

    let message = `السلام عليكم، حابة أطلب ${product.name}`;

    if (selectedColor) {
      message += ` لون ${selectedColor}`;
    }

    if (selectedSize) {
      message += ` مقاس ${selectedSize}`;
    }

    if (product.price > 0) {
      message += ` بسعر ${product.price} جنيه`;
    }

    message += ".";

    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank");

  });

});
