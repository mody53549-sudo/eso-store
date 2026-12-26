
document.addEventListener("DOMContentLoaded", () => {

  // ==============================
  // NAVBAR SHOW / HIDE ON SCROLL
  // ==============================

  const navbar = document.querySelector(".navbar");
  let lastScrollY = window.scrollY;

  if (navbar) {
    window.addEventListener("scroll", () => {

      if (window.innerWidth <= 768) {
        navbar.classList.remove("hide-navbar");
        return;
      }

      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 120) {
        navbar.classList.add("hide-navbar");
      } else {
        navbar.classList.remove("hide-navbar");
      }

      lastScrollY = currentScrollY;
    });
  }

  // ==============================
  // REVIEWS SLIDER
  // ==============================

  const reviewsTrack = document.querySelector("#reviewsTrack");
  const reviewCards = document.querySelectorAll(".review-card");
  const nextButton = document.querySelector("#reviewNext");
  const prevButton = document.querySelector("#reviewPrev");

  let reviewIndex = 0;

  function updateReviewsSlider() {
    if (!reviewsTrack || reviewCards.length === 0) return;

    reviewsTrack.style.transform =
      `translateX(-${reviewIndex * 100}%)`;
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      reviewIndex = (reviewIndex + 1) % reviewCards.length;
      updateReviewsSlider();
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      reviewIndex =
        (reviewIndex - 1 + reviewCards.length) % reviewCards.length;

      updateReviewsSlider();
    });
  }

  updateReviewsSlider();

  // ==============================
  // SMOOTH SCROLL
  // ==============================

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  // ==============================
  // FOOTER YEAR
  // ==============================

  const yearElement = document.querySelector("#current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // ==============================
  // CHECK IMAGES
  // ==============================

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      console.error("Image not found:", img.getAttribute("src"));
    });
  });

  // PRODUCT DETAILS PAGE LINK

  document.querySelectorAll(".product-card[data-product]").forEach((card) => {

    card.style.cursor = "pointer";

    card.addEventListener("click", () => {

      const productId = card.dataset.product;

      window.location.href = `product.html?id=${productId}`;

    });

  });

});
