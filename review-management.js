
document.addEventListener("DOMContentLoaded", () => {
  const supabase = window.supabaseClient;

  const reviewsContainer = document.getElementById("reviewsContainer");
  const totalReviews = document.getElementById("totalReviews");

  const reviewModal = document.getElementById("reviewModal");
  const addReviewButton = document.getElementById("addReviewButton");
  const closeReviewModal = document.getElementById("closeReviewModal");

  const reviewForm = document.getElementById("reviewForm");
  const reviewImage = document.getElementById("reviewImage");
  const reviewFormMessage = document.getElementById("reviewFormMessage");
  const saveReviewButton = document.getElementById("saveReviewButton");

  // Existing local reviews
  const localReviews = [
    "images/reviews/review-1.jpg",
    "images/reviews/review-2.jpg",
    "images/reviews/review-3.jpg",
    "images/reviews/review-4.jpg"
  ];

  function displayReviews(databaseReviews = []) {
    const allReviews = [
      ...localReviews.map((image, index) => ({
        image_url: image,
        label: `Review ${index + 1}`
      })),
      ...databaseReviews.map((review, index) => ({
        image_url: review.image_url,
        label: `New Review ${index + 1}`
      }))
    ];

    reviewsContainer.innerHTML = allReviews.map(review => `
      <div class="dashboard-review-card">
        <img src="${review.image_url}" alt="${review.label}" loading="lazy">
        <p>${review.label}</p>
      </div>
    `).join("");

    if (totalReviews) {
      totalReviews.textContent = allReviews.length;
    }
  }

  async function loadReviews() {
    const { data, error } = await supabase
      .from("reviews")
      .select("id, image_url, is_active, sort_order, created_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Loading reviews error:", error);
      displayReviews();
      return;
    }

    displayReviews(data || []);
  }

  // Open and close modal
  addReviewButton?.addEventListener("click", () => {
    reviewModal.hidden = false;
  });

  closeReviewModal?.addEventListener("click", () => {
    reviewModal.hidden = true;
  });

  // Upload review
  reviewForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const file = reviewImage.files[0];

    if (!file) {
      reviewFormMessage.textContent = "Please choose an image.";
      return;
    }

    if (!file.type.startsWith("image/")) {
      reviewFormMessage.textContent = "Please select an image file.";
      return;
    }

    if (!supabase) {
      reviewFormMessage.textContent = "Supabase connection not found.";
      return;
    }

    saveReviewButton.disabled = true;
    saveReviewButton.textContent = "UPLOADING...";
    reviewFormMessage.textContent = "";

    try {
      const extension = file.name.split(".").pop().toLowerCase();
      const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

      // Upload image to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("reviews")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public image URL
      const { data: urlData } = supabase.storage
        .from("reviews")
        .getPublicUrl(fileName);

      const imageUrl = urlData.publicUrl;

      // Get next display order
      const { data: existingReviews, error: orderError } = await supabase
        .from("reviews")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1);

      if (orderError) throw orderError;

      const nextOrder = existingReviews?.length
        ? (existingReviews[0].sort_order || 0) + 1
        : 1;

      // Save review in database
      const { error: insertError } = await supabase
        .from("reviews")
        .insert({
          image_url: imageUrl,
          is_active: true,
          sort_order: nextOrder
        });

      if (insertError) throw insertError;

      reviewForm.reset();
      reviewModal.hidden = true;
      reviewFormMessage.textContent = "";

      await loadReviews();

      alert("Review uploaded successfully!");

    } catch (error) {
      console.error("Review upload error:", error);
      reviewFormMessage.textContent =
        error.message || "Something went wrong while uploading.";
    } finally {
      saveReviewButton.disabled = false;
      saveReviewButton.textContent = "UPLOAD REVIEW";
    }
  });

  loadReviews();
});
