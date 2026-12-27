
// ========================================
// ESO STORE - PRODUCT DETAILS
// SUPABASE VERSION
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

  const WHATSAPP_NUMBER = "201030464217";
  const supabase = window.supabaseClient;

  // PAGE ELEMENTS

  const productDetails = document.querySelector(".product-details");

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
  let product = null;

  // GET PRODUCT SLUG FROM URL

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  // PRODUCT NOT FOUND

  function showNotFound(message = "Product Not Found") {
    productDetails.innerHTML = `
      <div class="product-not-found">
        <h2>${message}</h2>
        <p>Please return to our shop and choose a product.</p>
        <a href="index.html">Back To Shop</a>
      </div>
    `;
  }

  if (!supabase) {
    showNotFound("Connection Error");
    return;
  }

  if (!productId) {
    showNotFound();
    return;
  }

  // LOAD PRODUCT FROM SUPABASE

  try {

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", productId)
      .eq("is_active", true)
      .single();

    if (error || !data) {
      console.error("Product loading error:", error);
      showNotFound();
      return;
    }

    product = {
      name: data.name || "Product",
      price: Number(data.price) || 0,
      image: data.image_url || "",
      description: data.description || "",
      colors: Array.isArray(data.colors) ? data.colors : [],
      sizes: Array.isArray(data.sizes) ? data.sizes : [],
      hasSize: Boolean(data.has_size)
    };

  } catch (error) {

    console.error("Unexpected error:", error);
    showNotFound("Something Went Wrong");
    return;

  }

  // DISPLAY PRODUCT INFORMATION

  productImage.src = product.image;
  productImage.alt = product.name;

  productName.textContent = product.name;

  productPrice.textContent =
    product.price > 0
      ? `${product.price} EGP`
      : "Price available soon";

  productDescription.textContent = product.description;

  breadcrumbProduct.textContent = product.name;

  document.title = `${product.name} | ESO STORE`;

  // COLOR HEX CODES

  const colorMap = {
    "black": "#000000",
    "burgundy": "#800020",
    "beige": "#D9C5AD",
    "white": "#FFFFFF",
    "brown": "#8B4513",
    "red": "#FF0000",
    "blue": "#0000FF",
    "pink": "#FFC0CB",
    "grey": "#808080",
    "gray": "#808080"
  };

  // DISPLAY COLORS

  if (product.colors.length === 0) {

    colorSection.style.display = "none";

  } else {

    product.colors.forEach((color) => {

      const colorName =
        typeof color === "string" ? color : color.name;

      const colorHex =
        typeof color === "object" && color.hex
          ? color.hex
          : colorMap[String(colorName).toLowerCase()] || "#CCCCCC";

      const button = document.createElement("button");

      button.type = "button";
      button.className = "color-swatch";
      button.title = colorName;
      button.setAttribute("aria-label", colorName);

      const circle = document.createElement("span");
      circle.style.backgroundColor = colorHex;

      button.appendChild(circle);

      button.addEventListener("click", () => {

        document.querySelectorAll(".color-swatch").forEach((item) => {
          item.classList.remove("active");
        });

        button.classList.add("active");

        selectedColor = colorName;

        selectedColorText.textContent =
          `Selected Color: ${colorName}`;

      });

      colorOptions.appendChild(button);

    });

  }

  // DISPLAY SIZES

  if (!product.hasSize || product.sizes.length === 0) {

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

        selectedSizeText.textContent =
          `Selected Size: ${size}`;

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

    if (product.hasSize && product.sizes.length > 0 && !selectedSize) {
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
