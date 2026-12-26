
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

  const localReviews = [
    "images/reviews/review-1.jpg",
    "images/reviews/review-2.jpg",
    "images/reviews/review-3.jpg",
    "images/reviews/review-4.jpg"
  ];

  let databaseReviews = [];
  let hiddenLocalReviews = [];

  function displayReviews() {
    const visibleLocalReviews = localReviews.filter(
      image => !hiddenLocalReviews.includes(image)
    );

    const localHTML = visibleLocalReviews.map((image, index) => `
      <div class="dashboard-review-card">
        <img src="${image}" alt="Review ${index + 1}" loading="lazy">
        <p>Review ${index + 1}</p>
        <button
          type="button"
          class="delete-review-button"
          data-local-image="${image}">
          DELETE
        </button>
      </div>
    `).join("");

    const databaseHTML = databaseReviews.map((review, index) => `
      <div class="dashboard-review-card">
        <img src="${review.image_url}" alt="New Review ${index + 1}" loading="lazy">
        <p>New Review ${index + 1}</p>
        <button
          type="button"
          class="delete-review-button"
          data-review-id="${review.id}">
          DELETE
        </button>
      </div>
    `).join("");

    reviewsContainer.innerHTML = localHTML + databaseHTML;

    if (totalReviews) {
      totalReviews.textContent =
        visibleLocalReviews.length + databaseReviews.length;
    }
  }

  async function loadReviews() {
    const { data: reviews, error: reviewsError } = await supabase
      .from("reviews")
      .select("id, image_url, is_active, sort_order, created_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (reviewsError) {
      console.error("Loading reviews error:", reviewsError);
      return;
    }

    const { data: hidden, error: hiddenError } = await supabase
      .from("hidden_local_reviews")
      .select("image_url");

    if (hiddenError) {
      console.error("Loading hidden reviews error:", hiddenError);
      return;
    }

    databaseReviews = reviews || [];
    hiddenLocalReviews = (hidden || []).map(item => item.image_url);

    displayReviews();
  }

  // Delete reviews
  reviewsContainer?.addEventListener("click", async (event) => {
    const button = event.target.closest(".delete-review-button");
    if (!button) return;

    const localImage = button.dataset.localImage;
    const reviewId = button.dataset.reviewId;

    if (!confirm("Are you sure you want to delete this review?")) {
      return;
    }

    button.disabled = true;
    button.textContent = "DELETING...";

    try {
      if (localImage) {
        const { error } = await supabase
          .from("hidden_local_reviews")
          .insert({ image_url: localImage });

        if (error) throw error;

        alert("Review hidden successfully!");
      } else if (reviewId) {
        const review = databaseReviews.find(
          item => String(item.id) === String(reviewId)
        );

        if (!review) throw new Error("Review not found.");

        const marker = "/storage/v1/object/public/reviews/";
        const markerIndex = review.image_url.indexOf(marker);

        if (markerIndex === -1) {
          throw new Error("Could not identify the review image.");
        }

        const filePath = decodeURIComponent(
          review.image_url.substring(markerIndex + marker.length)
        );

        const { error: deleteError } = await supabase
          .from("reviews")
          .delete()
          .eq("id", reviewId);

        if (deleteError) throw deleteError;

        const { error: storageError } = await supabase.storage
          .from("reviews")
          .remove([filePath]);

        if (storageError) {
          console.error("Storage deletion error:", storageError);
          alert("Review record deleted, but its image remains in Storage.");
        } else {
          alert("Review deleted successfully!");
        }
      }

      await loadReviews();

    } catch (error) {
      console.error("Delete review error:", error);
      alert(error.message || "Could not delete review.");
      await loadReviews();
    }
  });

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

      const { error: uploadError } = await supabase.storage
        .from("reviews")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("reviews")
        .getPublicUrl(fileName);

      const imageUrl = urlData.publicUrl;

      const { data: existingReviews, error: orderError } = await supabase
        .from("reviews")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1);

      if (orderError) throw orderError;

      const nextOrder = existingReviews?.length
        ? (existingReviews[0].sort_order || 0) + 1
        : 1;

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

  if (!supabase) {
    console.error("Supabase connection not found.");
    return;
  }

  loadReviews();
});
