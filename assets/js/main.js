// ----- Theme toggle -----
document.getElementById("themeToggle").addEventListener("click", function () {
  var root = document.documentElement;
  var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

document.getElementById("year").textContent = new Date().getFullYear();

// ----- Fade images in once they've loaded -----
// Adds "loaded" to the image and "is-loaded" to its frame, which stops the placeholder shimmer
function whenLoaded(img) {
  var frame = img.closest(".tile, .hero-wrap");
  function done() {
    img.classList.add("loaded");
    if (frame) frame.classList.add("is-loaded");
  }
  if (img.complete && img.naturalWidth > 0) done();
  else img.addEventListener("load", done, { once: true });
}
document.querySelectorAll(".tile img, .hero, .avatar, .prose img").forEach(whenLoaded);

// ----- Round favicon from the profile picture (falls back to the square image) -----
(function () {
  var link = document.getElementById("favicon");
  if (!link) return;
  var img = new Image();
  img.onload = function () {
    try {
      var size = 64, c = document.createElement("canvas");
      c.width = c.height = size;
      var ctx = c.getContext("2d");
      var s = Math.min(img.width, img.height);
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      link.href = c.toDataURL("image/png");
    } catch (e) {}
  };
  img.src = link.getAttribute("href");
})();

// ----- Load more: shows `step` items at a time, button hides when all are shown -----
function makePager(items, button, matches) {
  var step = parseInt(button.dataset.step, 10) || 24;
  var shown = step;
  matches = matches || function () { return true; };

  // animate = fade up the items that are shown (not used on first page load)
  function update(animate) {
    var matched = items.filter(matches);
    items.forEach(function (el) { el.classList.add("hidden"); el.classList.remove("reveal"); });
    var n = 0;
    matched.forEach(function (el, i) {
      var show = i < shown;
      el.classList.toggle("hidden", !show);
      if (show && animate) {
        void el.offsetWidth;                                      // restart the animation
        el.style.animationDelay = Math.min(n++ * 30, 300) + "ms"; // slight stagger
        el.classList.add("reveal");
      }
    });
    button.hidden = matched.length <= shown;
  }

  button.addEventListener("click", function () { shown += step; update(true); });
  update(false);
  return { reset: function () { shown = step; update(true); } };
}

// ----- Projects page -----
(function () {
  var button = document.getElementById("projectsMore");
  if (!button) return;
  makePager(Array.prototype.slice.call(document.querySelectorAll(".projects .project")), button);
})();

// ----- Gallery page -----
(function () {
  var grid = document.getElementById("galleryGrid");
  if (!grid) return;

  var tiles = Array.prototype.slice.call(grid.querySelectorAll(".tile"));

  // Mark tiles whose image file is missing
  tiles.forEach(function (tile) {
    var img = tile.querySelector("img");
    var markMissing = function () { tile.classList.add("missing"); };
    img.addEventListener("error", markMissing);
    if (img.complete && img.naturalWidth === 0) markMissing();
  });

  // Filters + Load more
  var filter = "all";
  var pager = makePager(tiles, document.getElementById("galleryMore"), function (t) {
    return filter === "all" || t.dataset.type === filter;
  });

  var filters = document.querySelectorAll(".filter");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.toggle("active", b === btn); });
      filter = btn.dataset.filter;
      pager.reset();
    });
  });

  // Lightbox (cycles through the pieces currently shown)
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCaption = document.getElementById("lbCaption");
  var lbCount = document.getElementById("lbCount");
  var current = null;

  function visibleTiles() {
    return tiles.filter(function (t) {
      return !t.classList.contains("hidden") &&
             !t.classList.contains("missing") &&
             !t.classList.contains("has-page");
    });
  }

  // Show the image at its true pixel size (1 image pixel = 1 screen pixel),
  // only shrinking it if it's too big to fit the window. Never enlarged.
  function sizeLightboxImage() {
    if (!lbImg.naturalWidth) return;
    var dpr = window.devicePixelRatio || 1;
    var w = lbImg.naturalWidth / dpr;
    var h = lbImg.naturalHeight / dpr;
    var fit = Math.min(1, (window.innerWidth * 0.92) / w, (window.innerHeight * 0.86) / h);
    lbImg.style.width = Math.round(w * fit) + "px";
    lbImg.style.height = Math.round(h * fit) + "px";
  }
  lbImg.addEventListener("load", sizeLightboxImage);
  window.addEventListener("resize", function () {
    if (lb.classList.contains("open")) sizeLightboxImage();
  });

  function open(tile) {
    var img = tile.querySelector("img");
    current = tile;
    lbImg.style.width = lbImg.style.height = "";
    lbImg.src = img.src;
    if (lbImg.complete) sizeLightboxImage();
    lbImg.alt = img.alt;
    lbCaption.textContent = img.alt;
    var list = visibleTiles();
    lbCount.textContent = list.length > 1 ? (list.indexOf(tile) + 1) + " / " + list.length : "";
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  }

  function close() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
  }

  function step(dir) {
    var list = visibleTiles();
    if (!list.length) return;
    var pos = list.indexOf(current);
    open(list[(pos + dir + list.length) % list.length]);
  }

  // Pieces with their own page are links; everything else opens the lightbox
  tiles.forEach(function (tile) {
    if (tile.classList.contains("has-page")) return;
    tile.addEventListener("click", function () {
      if (!tile.classList.contains("missing")) open(tile);
    });
  });

  document.getElementById("lbClose").addEventListener("click", close);
  document.getElementById("lbPrev").addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
  document.getElementById("lbNext").addEventListener("click", function (e) { e.stopPropagation(); step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
})();
