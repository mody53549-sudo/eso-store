
document.addEventListener("DOMContentLoaded", async () => {
  const supabase = window.supabaseClient;

  if (!supabase) {
    console.error("Supabase is not initialized.");
    return;
  }

  const products = [
    {
      slug: "boot-1",
      name: "Boots",
      categorySlug: "boots",
      image: "images/boots/boot-1.jpg",
      colors: ["Burgundy", "Black"],
      has_size: true
    },
    {
      slug: "boot-2",
      name: "Boots",
      categorySlug: "boots",
      image: "images/boots/boot-2.jpg",
      colors: ["Burgundy", "Black"],
      has_size: true
    },
    {
      slug: "heel-1",
      name: "Heels",
      categorySlug: "heels",
      image: "images/heels/heel-1.jpg",
      colors: ["Burgundy", "Black"],
      has_size: true
    },
    {
      slug: "heel-2",
      name: "Heels",
      categorySlug: "heels",
      image: "images/heels/heel-2.jpg",
      colors: ["Burgundy", "Black"],
      has_size: true
    },
    {
      slug: "bag-1",
      name: "Bag",
      categorySlug: "bags",
      image: "images/bags/bag-1.jpg",
      colors: ["Burgundy", "Black"],
      has_size: false
    },
    {
      slug: "shoes-1",
      name: "Shoes",
      categorySlug: "shoes",
      image: "images/shoes/shoes-1.jpg",
      colors: ["Beige"],
      has_size: true
    },
    {
      slug: "slipper-1",
      name: "Slipper",
      categorySlug: "slippers",
      image: "images/slippers/slipper-1.jpg",
      colors: ["Black", "Beige"],
      has_size: true
    },
    {
      slug: "slipper-2",
      name: "Slipper",
      categorySlug: "slippers",
      image: "images/slippers/slipper-2.jpg",
      colors: ["Black", "Beige"],
      has_size: true
    },
    {
      slug: "half-boot-1",
      name: "Half Boot",
      categorySlug: "half-boots",
      image: "images/half-boots/half-boot-1.jpg",
      colors: ["Black"],
      has_size: true
    }
  ];

  try {
    const { data: categories, error: categoryError } =
      await supabase
        .from("categories")
        .select("id, name, slug");

    if (categoryError) throw categoryError;

    const categoryMap = new Map(
      categories.map(category => [category.slug, category])
    );

    for (const product of products) {
      console.log("Checking:", product.slug);

      // Don't import the same product twice
      const { data: existing, error: checkError } =
        await supabase
          .from("products")
          .select("id")
          .eq("slug", product.slug)
          .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        console.log("Already exists, skipped:", product.slug);
        continue;
      }

      const category = categoryMap.get(product.categorySlug);

      if (!category) {
        throw new Error(
          "Category not found: " + product.categorySlug
        );
      }

      // Read the original image from the website
      const response = await fetch(product.image);

      if (!response.ok) {
        throw new Error("Image not found: " + product.image);
      }

      const imageBlob = await response.blob();

      const imagePath = `legacy/${product.slug}.jpg`;

      // Upload image to Supabase Storage
      const { error: uploadError } = await supabase
        .storage
        .from("products")
        .upload(imagePath, imageBlob, {
          contentType: "image/jpeg",
          upsert: true
        });

      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase
        .storage
        .from("products")
        .getPublicUrl(imagePath);

      // Insert product into database
      const { error: insertError } = await supabase
        .from("products")
        .insert({
          slug: product.slug,
          name: product.name,
          category: category.name,
          category_id: category.id,
          price: 0,
          description: "",
          image_url: publicUrl.publicUrl,
          colors: product.colors,
          sizes: product.has_size ? [36, 37, 38, 39, 40, 41] : [],
          has_size: product.has_size,
          is_active: true
        });

      if (insertError) throw insertError;

      console.log("Imported successfully:", product.slug);
    }

    alert("Migration completed! Check your dashboard.");
  } catch (error) {
    console.error("Migration error:", error);
    alert("Migration failed: " + error.message);
  }
});
