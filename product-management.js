
document.addEventListener("DOMContentLoaded", () => {
  const supabase = window.supabaseClient;

  if (!supabase) {
    console.error("Supabase client not initialized.");
    return;
  }

  const productsContainer = document.getElementById("productsContainer");
  const totalProducts = document.getElementById("totalProducts");
  const addProductButton = document.getElementById("addProductButton");

  // Load products from Supabase
  async function loadProducts() {
    productsContainer.innerHTML =
      '<p class="dashboard-empty-message">Loading products...</p>';

    const { data: products, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Products loading error:", error);
      productsContainer.innerHTML =
        '<p class="dashboard-empty-message">Could not load products.</p>';
      return;
    }

    totalProducts.textContent = products.length;

    if (products.length === 0) {
      productsContainer.innerHTML =
        '<p class="dashboard-empty-message">No products added yet.</p>';
      return;
    }

    productsContainer.innerHTML = "";

    products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "dashboard-product-card";

      const image = document.createElement("img");
      image.src = product.image_url || "";
      image.alt = product.name;
      image.className = "dashboard-product-image";

      const details = document.createElement("div");
      details.className = "dashboard-product-details";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const price = document.createElement("p");
      price.textContent = `${product.price || 0} EGP`;

      const category = document.createElement("p");
      category.textContent = product.category;

      const status = document.createElement("span");
      status.textContent = product.is_active ? "Active" : "Hidden";
      status.className = product.is_active
        ? "product-status active"
        : "product-status hidden";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "EDIT";
      editButton.addEventListener("click", () => {
        alert("Product editing will be added in the next step.");
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "DELETE";
      deleteButton.addEventListener("click", async () => {
        const confirmed = confirm(
          `Are you sure you want to delete ${product.name}?`
        );

        if (!confirmed) return;

        const { error: deleteError } = await supabase
          .from("products")
          .delete()
          .eq("id", product.id);

        if (deleteError) {
          alert("Could not delete product: " + deleteError.message);
          return;
        }

        loadProducts();
      });

      details.append(name, price, category, status, editButton, deleteButton);
      card.append(image, details);
      productsContainer.appendChild(card);
    });
  }

  // Temporary button until the add-product form is built
  if (addProductButton) {
    addProductButton.addEventListener("click", () => {
      alert("The add product form will be added in the next step.");
    });
  }

  loadProducts();
});
