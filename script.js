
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
  // REVIEWS SLIDER - SUPABASE
  // ==============================

  const reviewsTrack = document.querySelector("#reviewsTrack");
  const nextButton = document.querySelector("#reviewNext");
  const prevButton = document.querySelector("#reviewPrev");

  let reviewIndex = 0;
  let reviewCards = [];

  // Existing reviews
  const localReviews = [
    "images/reviews/review-1.jpg",
    "images/reviews/review-2.jpg",
    "images/reviews/review-3.jpg",
    "images/reviews/review-4.jpg"
  ];

  function updateReviewsSlider() {
    if (!reviewsTrack || reviewCards.length === 0) return;

    reviewsTrack.style.transform =
      `translateX(-${reviewIndex * 100}%)`;
  }

  function renderReviews(databaseReviews = []) {
    if (!reviewsTrack) return;

    reviewsTrack.innerHTML = "";

    const allReviews = [
      ...localReviews,
      ...databaseReviews.map(review => review.image_url)
    ];

    allReviews.forEach((imageUrl, index) => {
      const card = document.createElement("div");
      card.className = "review-card";

      const img = document.createElement("img");
      img.src = imageUrl;
      img.alt = `Customer Review ${index + 1}`;
      img.loading = "lazy";

      card.appendChild(img);
      reviewsTrack.appendChild(card);
    });

    reviewCards = reviewsTrack.querySelectorAll(".review-card");
    reviewIndex = 0;
    updateReviewsSlider();
  }

  async function loadWebsiteReviews() {
    const supabase = window.supabaseClient;

    if (!supabase) {
      console.error("Supabase connection not found.");
      renderReviews();
      return;
    }

    const { data, error } = await supabase
      .from("reviews")
      .select("image_url")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Reviews loading error:", error);
      renderReviews();
      return;
    }

    renderReviews(data || []);
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      if (reviewCards.length === 0) return;

      reviewIndex = (reviewIndex + 1) % reviewCards.length;
      updateReviewsSlider();
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      if (reviewCards.length === 0) return;

      reviewIndex =
        (reviewIndex - 1 + reviewCards.length) % reviewCards.length;

      updateReviewsSlider();
    });
  }

  loadWebsiteReviews();

  // ==============================
  // REVIEWS SLIDER - SUPABASE
  // ==============================

  const reviewsTrack = document.querySelector("#reviewsTrack");
  const nextButton = document.querySelector("#reviewNext");
  const prevButton = document.querySelector("#reviewPrev");

  let reviewIndex = 0;
  let reviewCards = [];

  // Existing reviews
  const localReviews = [
    "images/reviews/review-1.jpg",
    "images/reviews/review-2.jpg",
    "images/reviews/review-3.jpg",
    "images/reviews/review-4.jpg"
  ];

  function updateReviewsSlider() {
    if (!reviewsTrack || reviewCards.length === 0) return;

    reviewsTrack.style.transform =
      `translateX(-${reviewIndex * 100}%)`;
  }

  function renderReviews(databaseReviews = []) {
    if (!reviewsTrack) return;

    reviewsTrack.innerHTML = "";

    const allReviews = [
      ...localReviews,
      ...databaseReviews.map(review => review.image_url)
    ];

    allReviews.forEach((imageUrl, index) => {
      const card = document.createElement("div");
      card.className = "review-card";

      const img = document.createElement("img");
      img.src = imageUrl;
      img.alt = `Customer Review ${index + 1}`;
      img.loading = "lazy";

      card.appendChild(img);
      reviewsTrack.appendChild(card);
    });

    reviewCards = reviewsTrack.querySelectorAll(".review-card");
    reviewIndex = 0;
    updateReviewsSlider();
  }

  async function loadWebsiteReviews() {
    const supabase = window.supabaseClient;

    if (!supabase) {
      console.error("Supabase connection not found.");
      renderReviews();
      return;
    }

    const { data, error } = await supabase
      .from("reviews")
      .select("image_url")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Reviews loading error:", error);
      renderReviews();
      return;
    }

    renderReviews(data || []);
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      if (reviewCards.length === 0) return;

      reviewIndex = (reviewIndex + 1) % reviewCards.length;
      updateReviewsSlider();
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      if (reviewCards.length === 0) return;

      reviewIndex =
        (reviewIndex - 1 + reviewCards.length) % reviewCards.length;

      updateReviewsSlider();
    });
  }

  loadWebsiteReviews();

 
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
