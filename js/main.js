/**
 * Edith-Stein-Haus – Kinder- und Familienzentrum Konstanz
 * Globale Interaktionen: Navigation, Scroll-Reveal, Hero-Parallaxe, FAQ.
 * Vanilla JS, keine Abhängigkeiten. Respektiert prefers-reduced-motion.
 */

/* Platzhalter-Konfiguration: durch echte Werte ersetzen, sobald vorhanden. */
window.SITE_CONFIG = {
  googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY", // aktuell ungenutzt: Kartenmodul nutzt den API-freien Google-Maps-Embed
  calendlyUrl: "https://calendly.com/edith-stein-haus-konstanz/hausfuehrung", // Platzhalter – echten Calendly-Link ergänzen
};

(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Mobile Navigation ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var body = document.body;

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.querySelectorAll(".nav-primary a").forEach(function (link) {
      link.addEventListener("click", function () {
        body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("nav-open")) {
        body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- Header Scroll-Shadow ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });
  }

  /* ---------- Scroll Reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Hero Parallax (Scroll + Maus), performant via rAF ---------- */
  var hero = document.querySelector(".hero");
  if (hero && !prefersReducedMotion) {
    var media = hero.querySelector(".hero-media");
    var orbs = hero.querySelector(".hero-orbs");
    var ticking = false;
    var pointerX = 0;
    var pointerY = 0;

    var applyTransform = function () {
      var scrollY = window.scrollY || 0;
      var heroRect = hero.getBoundingClientRect();
      var inView = heroRect.bottom > 0 && heroRect.top < window.innerHeight;

      if (inView) {
        var scrollShift = Math.min(scrollY * 0.28, 160);
        if (media) {
          media.style.transform =
            "translate3d(" +
            pointerX * 10 +
            "px," +
            (scrollShift * -1 + pointerY * 8) +
            "px,0) scale(1.08)";
        }
        if (orbs) {
          orbs.style.transform =
            "translate3d(" +
            pointerX * -18 +
            "px," +
            (scrollShift * 0.4 + pointerY * -14) +
            "px,0)";
        }
      }
      ticking = false;
    };

    var requestTick = function () {
      if (!ticking) {
        window.requestAnimationFrame(applyTransform);
        ticking = true;
      }
    };

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener(
      "pointermove",
      function (e) {
        var rect = hero.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        requestTick();
      },
      { passive: true }
    );
    applyTransform();
  }

  /* ---------- FAQ: nur ein Panel gleichzeitig geöffnet (optional, pro Liste) ---------- */
  document.querySelectorAll(".faq-list").forEach(function (list) {
    var items = list.querySelectorAll("details.faq-item");
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (item.open) {
          items.forEach(function (other) {
            if (other !== item) other.open = false;
          });
        }
      });
    });
  });

  /* ---------- Lazy-Load Absicherung für Bilder ohne native Unterstützung ---------- */
  if (!("loading" in HTMLImageElement.prototype)) {
    var lazyImgs = document.querySelectorAll("img[loading='lazy']");
    if ("IntersectionObserver" in window) {
      var imgObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var img = entry.target;
            if (img.dataset.src) img.src = img.dataset.src;
            imgObserver.unobserve(img);
          }
        });
      });
      lazyImgs.forEach(function (img) {
        imgObserver.observe(img);
      });
    }
  }

  /* ---------- Aktuelles Jahr im Footer ---------- */
  var yearEl = document.querySelector("[data-current-year]");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
