document.addEventListener("DOMContentLoaded", () => {
  const reviewsContainer = document.getElementById("reviewsContainer");
  const totalReviews = document.getElementById("totalReviews");

  const reviewModal = document.getElementById("reviewModal");
  const addReviewButton = document.getElementById("addReviewButton");
  const closeReviewModal = document.getElementById("closeReviewModal");

  const reviews = [
    "images/reviews/review-1.jpg",
    "images/reviews/review-2.jpg",
    "images/reviews/review-3.jpg",
    "images/reviews/review-4.jpg"
  ];

  // Display existing reviews
  if (reviewsContainer) {
    reviewsContainer.innerHTML = reviews.map((image, index) => `
      <div class="dashboard-review-card">
        <img src="${image}" alt="Customer Review ${index + 1}" loading="lazy">
        <p>Review ${index + 1}</p>
      </div>
    `).join("");
  }

  if (totalReviews) {
    totalReviews.textContent = reviews.length;
  }

  // Open review modal
  if (addReviewButton && reviewModal) {
    addReviewButton.addEventListener("click", () => {
      reviewModal.hidden = false;
    });
  }

  // Close review modal
  if (closeReviewModal && reviewModal) {
    closeReviewModal.addEventListener("click", () => {
      reviewModal.hidden = true;
    });
  }
});
