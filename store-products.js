
document.addEventListener("DOMContentLoaded", async () => {
  const supabase = window.supabaseClient;

  if (!supabase) {
    console.error("Supabase client is not initialized.");
    return;
  }

  const productsContainer = document.getElementById("products");
  const nav = document.querySelector(".nav-links");

  if (!productsContainer) {
    console.error("Products container not found.");
    return;
  }

  // Match database category slugs to existing homepage section IDs
  const legacySectionIds = {
    boots: "boots",
    heels: "heels",
    bags: "bag",
    shoes: "shoes",
    slippers: "slipper",
    "half-boots": "half-boot"
  };

  // Colors mapping
  const colorMap = {
    black: "#24211F",
    burgundy: "#800020",
    beige: "#D9C5AD",
    white: "#FFFFFF",
    red: "#D62828",
    blue: "#2563EB",
    brown: "#8B5E3C",
    pink: "#E9A8B5",
    green: "#2E7D32",
    grey: "#808080",
    gray: "#808080"
  };

  function getSectionId(category) {
    return legacySectionIds[category.slug] || category.slug;
  }

  // Find or create a category section
  function getOrCreateSection(category) {
    const sectionId = getSectionId(category);

    let section = document.getElementById(sectionId);

    if (!section) {
      section = document.createElement("section");
      section.id = sectionId;
      section.className = "category-section";

      const heading = document.createElement("div");
      heading.className = "section-heading";

      const smallTitle = document.createElement("span");
      smallTitle.textContent = "OUR COLLECTION";

      const title = document.createElement("h2");
      title.textContent = category.name;

      heading.appendChild(smallTitle);
      heading.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "products-grid";

      section.appendChild(heading);
      section.appendChild(grid);

      productsContainer.appendChild(section);
    }

    let grid = section.querySelector(".products-grid");

    if (!grid) {
      grid = document.createElement("div");
      grid.className = "products-grid";
      section.appendChild(grid);
    }

    // Update existing section heading
    const title = section.querySelector("h2");
    if (title) title.textContent = category.name;

    return { section, grid, sectionId };
  }

  // Update navigation and add newly created categories
  function updateNavigation(categories) {
    if (!nav) return;

    categories.forEach((category) => {
      const sectionId = getSectionId(category);

      let link = Array.from(nav.querySelectorAll("a")).find((a) => {
        return a.getAttribute("href") === `#${sectionId}`;
      });

      if (!link) {
        link = document.createElement("a");
        link.href = `#${sectionId}`;
        nav.appendChild(link);
      }

      link.textContent = category.name;
    });
  }

  // Create a product card safely
  function createProductCard(product) {
    const card = document.createElement("div");
    card.className = "product-card";
    card.dataset.product = product.slug;
    card.style.cursor = "pointer";

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "product-image";

    const image = document.createElement("img");
    image.src = product.image_url || "";
    image.alt = product.name || "Product";
    image.loading = "lazy";

    imageWrapper.appendChild(image);

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `${Number(product.price || 0).toLocaleString("en-US")} EGP`;

    const colorsWrapper = document.createElement("div");
    colorsWrapper.className = "color-options";

    if (Array.isArray(product.colors)) {
      product.colors.forEach((color) => {
        const dot = document.createElement("span");
        dot.className = "color-dot";

        const normalizedColor = String(color).trim().toLowerCase();

        dot.style.backgroundColor =
          colorMap[normalizedColor] || normalizedColor;

        dot.title = color;

        colorsWrapper.appendChild(dot);
      });
    }

    card.appendChild(imageWrapper);
    card.appendChild(name);
    card.appendChild(price);
    card.appendChild(colorsWrapper);

    // Dynamic cards need their own click handler
    card.addEventListener("click", () => {
      window.location.href =
        `product.html?id=${encodeURIComponent(product.slug)}`;
    });

    return card;
  }

  try {
    // Get active categories
    const { data: categories, error: categoriesError } =
      await supabase
        .from("categories")
        .select("id, name, slug, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

    if (categoriesError) throw categoriesError;

    // Get active products
    const { data: products, error: productsError } =
      await supabase
        .from("products")
        .select(`
          id,
          slug,
          name,
          category,
          category_id,
          price,
          image_url,
          colors,
          sizes,
          has_size,
          description
        `)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (productsError) throw productsError;

    // Update category navigation
    updateNavigation(categories || []);

    // Create a lookup for categories
    const categoryById = new Map(
      (categories || []).map((category) => [
        category.id,
        category
      ])
    );

    // Display database products without deleting old products
    (products || []).forEach((product) => {
      const category = categoryById.get(product.category_id);

      if (!category) {
        console.warn(
          "Category not found for product:",
          product.name
        );
        return;
      }

      const { grid } = getOrCreateSection(category);

     // Replace old product card with latest database data
const alreadyExists = grid.querySelector(
  `[data-product="${CSS.escape(product.slug)}"]`
);

const card = createProductCard(product);

if (alreadyExists) {
  alreadyExists.replaceWith(card);
} else {
  grid.appendChild(card);
}
    });

    console.log("Store products loaded successfully.");

  } catch (error) {
    console.error("Error loading store products:", error);
  }
});
