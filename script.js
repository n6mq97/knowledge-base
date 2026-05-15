(function () {
  var viewport = document.getElementById("deckViewport");
  var btnPrev = document.getElementById("deckPrev");
  var btnNext = document.getElementById("deckNext");
  var dotsRoot = document.getElementById("deckDots");
  var bar = document.getElementById("readProgress");
  var counter = document.getElementById("deckCounter");
  var live = document.getElementById("deckLive");

  if (!viewport || !btnPrev || !btnNext || !dotsRoot) return;

  var slides = viewport.querySelectorAll(".deck__slide");
  var total = slides.length;
  if (total === 0) return;

  var dotButtons = [];
  var scrollRaf = 0;
  var lastIndex = -1;
  var reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function slideWidth() {
    return viewport.clientWidth;
  }

  function currentIndex() {
    var w = slideWidth();
    if (w <= 0) return 0;
    var i = Math.round(viewport.scrollLeft / w);
    if (i < 0) i = 0;
    if (i >= total) i = total - 1;
    return i;
  }

  function goTo(index) {
    var w = slideWidth();
    if (w <= 0) return;
    if (index < 0) index = 0;
    if (index >= total) index = total - 1;
    viewport.scrollTo({
      left: index * w,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function announce(index) {
    if (!live) return;
    var n = index + 1;
    live.textContent = "Слайд " + n + " из " + total;
  }

  function syncUi(index) {
    if (index === lastIndex) return;
    lastIndex = index;
    var pct = Math.round(((index + 1) / total) * 100);
    if (bar) {
      bar.style.width = pct + "%";
      bar.setAttribute("aria-valuenow", String(pct));
    }
    if (counter) {
      counter.textContent = index + 1 + " / " + total;
    }
    btnPrev.disabled = index <= 0;
    btnNext.disabled = index >= total - 1;
    for (var d = 0; d < dotButtons.length; d++) {
      if (d === index) {
        dotButtons[d].classList.add("deck__dot--active");
        dotButtons[d].setAttribute("aria-current", "true");
      } else {
        dotButtons[d].classList.remove("deck__dot--active");
        dotButtons[d].removeAttribute("aria-current");
      }
    }
    announce(index);
  }

  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(function () {
      scrollRaf = 0;
      syncUi(currentIndex());
    });
  }

  for (var i = 0; i < total; i++) {
    (function (idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "deck__dot";
      b.setAttribute("aria-label", "Слайд " + (idx + 1));
      b.addEventListener("click", function () {
        goTo(idx);
      });
      dotsRoot.appendChild(b);
      dotButtons.push(b);
    })(i);
  }

  btnPrev.addEventListener("click", function () {
    goTo(currentIndex() - 1);
  });

  btnNext.addEventListener("click", function () {
    goTo(currentIndex() + 1);
  });

  viewport.addEventListener("scroll", onScroll, { passive: true });

  viewport.addEventListener("scrollend", function () {
    syncUi(currentIndex());
  });

  window.addEventListener("resize", function () {
    var idx = currentIndex();
    viewport.scrollLeft = idx * slideWidth();
    syncUi(idx);
  });

  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented) return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown") {
      e.preventDefault();
      goTo(currentIndex() + 1);
    } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") {
      e.preventDefault();
      goTo(currentIndex() - 1);
    } else if (k === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (k === "End") {
      e.preventDefault();
      goTo(total - 1);
    }
  });

  syncUi(0);
  if (document.activeElement !== viewport) {
    viewport.focus({ preventScroll: true });
  }
})();
