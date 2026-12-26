
document.addEventListener("DOMContentLoaded", () => {
  const supabase = window.supabaseClient;

  if (!supabase) {
    console.error("Supabase client not initialized.");
    return;
  }

  const container = document.getElementById("productsContainer");
  const totalProducts = document.getElementById("totalProducts");
  const addButton = document.getElementById("addProductButton");

  const modal = document.getElementById("productModal");
  const closeModal = document.getElementById("closeProductModal");
  const form = document.getElementById("productForm");
  const categorySelect = document.getElementById("productCategory");
  const message = document.getElementById("productFormMessage");
  const saveButton = document.getElementById("saveProductButton");

  async function loadProducts() {
    container.innerHTML =
      '<p class="dashboard-empty-message">Loading products...</p>';

    const { data: products, error } = await supabase
      .from("products")
      .select("*, categories(name)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      container.innerHTML =
        '<p class="dashboard-empty-message">Could not load products.</p>';
      return;
    }

    totalProducts.textContent = products.length;
    container.innerHTML = "";

    if (!products.length) {
      container.innerHTML =
        '<p class="dashboard-empty-message">No products added yet.</p>';
      return;
    }

    products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "dashboard-product-card";

      if (product.image_url) {
        const image = document.createElement("img");
        image.src = product.image_url;
        image.alt = product.name;
        image.className = "dashboard-product-image";
        card.appendChild(image);
      }

      const details = document.createElement("div");
      details.className = "dashboard-product-details";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const price = document.createElement("p");
      price.textContent = `${product.price || 0} EGP`;

      const category = document.createElement("p");
      category.textContent =
        product.categories?.name || product.category || "No category";

      const status = document.createElement("p");
      status.textContent = product.is_active ? "Active" : "Hidden";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "DELETE";

      deleteButton.addEventListener("click", async () => {
        if (!confirm(`Delete ${product.name}?`)) return;

        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", product.id);

        if (error) {
          alert("Delete failed: " + error.message);
          return;
        }

        await loadProducts();
      });

      details.append(name, price, category, status, deleteButton);
      card.appendChild(details);
      container.appendChild(card);
    });
  }

  async function loadCategories() {
    const { data: categories, error } = await supabase
      .from("categories")
      .select("id, name")
      .eq("is_active", true)
      .order("sort_order");

    if (error) {
      console.error(error);
      message.textContent = "Could not load categories.";
      return;
    }

    categorySelect.innerHTML =
      '<option value="">Choose Category</option>';

    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.name;
      categorySelect.appendChild(option);
    });
  }

  function openModal() {
    form.reset();
    message.textContent = "";
    modal.hidden = false;
    loadCategories();
  }

  function hideModal() {
    modal.hidden = true;
  }

  addButton.addEventListener("click", openModal);
  closeModal.addEventListener("click", hideModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) hideModal();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const categoryId = categorySelect.value;
    const price = Number(document.getElementById("productPrice").value);
    const description =
      document.getElementById("productDescription").value.trim();

    const imageFile = document.getElementById("productImage").files[0];

    const colors = document.getElementById("productColors").value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const hasSize = document.getElementById("productHasSize").checked;

    const sizes = hasSize
      ? document.getElementById("productSizes").value
          .split(",")
          .map((item) => Number(item.trim()))
          .filter((item) => Number.isInteger(item) && item > 0)
      : [];

    const isActive = document.getElementById("productIsActive").checked;

    if (!name || !categoryId || !imageFile) {
      message.textContent = "Please complete all required fields.";
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      message.textContent = "Please enter a valid price.";
      return;
    }

    if (!imageFile.type.startsWith("image/")) {
      message.textContent = "Please choose an image file.";
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "SAVING...";
    message.textContent = "Uploading image...";

    try {
      const extension = imageFile.name.split(".").pop().toLowerCase();
      const filePath =
        `${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(filePath, imageFile, {
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("products")
        .getPublicUrl(filePath);

      const imageUrl = publicUrlData.publicUrl;

      const { data: category, error: categoryError } = await supabase
        .from("categories")
        .select("name")
        .eq("id", categoryId)
        .single();

      if (categoryError) throw categoryError;

      const slug = `${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${Date.now()}`;

      const { error: insertError } = await supabase
        .from("products")
        .insert({
          name,
          slug,
          category: category.name,
          category_id: categoryId,
          price,
          description,
          image_url: imageUrl,
          colors,
          sizes,
          has_size: hasSize,
          is_active: isActive
        });

      if (insertError) throw insertError;

      message.style.color = "green";
      message.textContent = "Product added successfully!";

      await loadProducts();

      setTimeout(() => {
        hideModal();
      }, 1000);

    } catch (error) {
      console.error(error);
      message.style.color = "#800020";
      message.textContent = error.message || "Something went wrong.";
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = "SAVE PRODUCT";
    }
  });

  loadProducts();
});

 
