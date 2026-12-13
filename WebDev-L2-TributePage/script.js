// =====================================================
//  Tribute page: a few small touches written in plain JavaScript
// =====================================================

// ---------- 1. Photo fallback ----------
// If a photo file is missing, hide the broken image.
// The hero shows the "RT" initials; the story photo disappears.
const photos = document.querySelectorAll("img[data-fallback]");

function hideBrokenPhoto(img) {
  const holder = img.closest("figure, .photo-frame");
  if (holder) {
    holder.classList.add("no-image");
  }
}

photos.forEach(function (img) {
  img.addEventListener("error", function () {
    hideBrokenPhoto(img);
  });
  // The image may have failed before this script ran
  if (img.complete && img.naturalWidth === 0) {
    hideBrokenPhoto(img);
  }
});

// ---------- 2. Reading progress bar ----------
const progressBar = document.getElementById("progress");

function updateProgress() {
  const scrolled = window.scrollY;
  const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = totalHeight > 0 ? (scrolled / totalHeight) * 100 : 0;
  progressBar.style.width = percent + "%";
}

window.addEventListener("scroll", updateProgress);
updateProgress();

// ---------- 3. Fade-in when items scroll into view ----------
const revealItems = document.querySelectorAll(".reveal");

function showItem(item) {
  item.classList.add("visible");
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        showItem(entry.target);
        observer.unobserve(entry.target); // animate each item only once
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach(function (item) {
    observer.observe(item);
  });
} else {
  // Very old browsers: just show everything
  revealItems.forEach(showItem);
}
