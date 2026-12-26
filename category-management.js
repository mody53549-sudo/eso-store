
document.addEventListener("DOMContentLoaded", () => {
  const supabase = window.supabaseClient;

  if (!supabase) {
    console.error("Supabase client not initialized.");
    return;
  }

  const container = document.getElementById("categoriesContainer");
  const addButton = document.getElementById("addCategoryButton");

  async function loadCategories() {
    container.innerHTML =
      '<p class="dashboard-empty-message">Loading categories...</p>';

    const { data: categories, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      console.error(error);
      container.innerHTML =
        '<p class="dashboard-empty-message">Could not load categories.</p>';
      return;
    }

    container.innerHTML = "";

    if (!categories.length) {
      container.innerHTML =
        '<p class="dashboard-empty-message">No categories yet.</p>';
      return;
    }

    categories.forEach((category) => {
      const card = document.createElement("article");
      card.className = "dashboard-product-card";

      const details = document.createElement("div");
      details.className = "dashboard-product-details";

      const name = document.createElement("h3");
      name.textContent = category.name;

      const slug = document.createElement("p");
      slug.textContent = `Slug: ${category.slug}`;

      const status = document.createElement("p");
      status.textContent = category.is_active ? "Active" : "Hidden";

      const editButton = document.createElement("button");
      editButton.textContent = "EDIT";
      editButton.type = "button";

      editButton.addEventListener("click", async () => {
        const newName = prompt("Enter the new category name:", category.name);

        if (!newName || !newName.trim()) return;

        const { error } = await supabase
          .from("categories")
          .update({ name: newName.trim() })
          .eq("id", category.id);

        if (error) {
          alert("Could not update category: " + error.message);
          return;
        }

        loadCategories();
      });

      const toggleButton = document.createElement("button");
      toggleButton.textContent = category.is_active ? "HIDE" : "SHOW";
      toggleButton.type = "button";

      toggleButton.addEventListener("click", async () => {
        const { error } = await supabase
          .from("categories")
          .update({ is_active: !category.is_active })
          .eq("id", category.id);

        if (error) {
          alert("Could not change category status: " + error.message);
          return;
        }

        loadCategories();
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "DELETE";
      deleteButton.type = "button";

      deleteButton.addEventListener("click", async () => {
        const confirmed = confirm(
          `Delete the category "${category.name}"?`
        );

        if (!confirmed) return;

        const { error } = await supabase
          .from("categories")
          .delete()
          .eq("id", category.id);

        if (error) {
          alert("Could not delete category: " + error.message);
          return;
        }

        loadCategories();
      });

      details.append(
        name,
        slug,
        status,
        editButton,
        toggleButton,
        deleteButton
      );

      card.appendChild(details);
      container.appendChild(card);
    });
  }

  addButton.addEventListener("click", async () => {
    const name = prompt("Enter the new category name:");

    if (!name || !name.trim()) return;

    const slug = prompt(
      "Enter a unique English slug (example: sports-shoes):"
    );

    if (!slug || !/^[a-z0-9-]+$/.test(slug.trim())) {
      alert("Please enter a valid English slug using letters, numbers and hyphens.");
      return;
    }

    const { error } = await supabase
      .from("categories")
      .insert({
        name: name.trim(),
        slug: slug.trim(),
        sort_order: 0
      });

    if (error) {
      alert("Could not add category: " + error.message);
      return;
    }

    loadCategories();
  });

  loadCategories();
});
