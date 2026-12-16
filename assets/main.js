(function () {
  "use strict";

  const root = document.documentElement;
  const body = document.body;

  // Theme toggle
  const themeToggle = document.getElementById("theme-toggle");
  function syncThemeButton() {
    if (!themeToggle) return;
    const isDark = root.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener("click", function () {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      if (next === "dark") {
        root.dataset.theme = "dark";
      } else {
        delete root.dataset.theme;
      }
      try {
        localStorage.setItem("theme", next);
      } catch (err) {
        /* storage unavailable */
      }
      syncThemeButton();
    });
  }

  // Mobile navigation
  const nav = document.getElementById("primary-nav");
  const menuToggle = document.getElementById("menu-toggle");

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (nav && menuToggle) {
    menuToggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.classList.toggle("is-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  // Header scroll state + back to top
  const header = document.querySelector(".site-header");
  const toTop = document.getElementById("to-top");
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        const y = window.scrollY;
        if (header) header.classList.toggle("is-scrolled", y > 12);
        if (toTop) toTop.classList.toggle("is-visible", y > 620);
        if (y < 220) {
          navLinks.forEach(function (link) {
            link.classList.remove("is-active");
            link.removeAttribute("aria-current");
          });
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Active nav link
  const navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      const isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-28% 0px -62% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // Reveal on scroll
  const revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Publication filters and search
  const pubItems = Array.prototype.slice.call(document.querySelectorAll(".pub-item"));
  const filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  const searchInput = document.getElementById("pub-search");
  const pubCount = document.getElementById("pub-count");
  const pubEmpty = document.getElementById("pub-empty");
  let activeFilter = "all";

  function applyPublicationFilters() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let visible = 0;

    pubItems.forEach(function (item) {
      const matchesKind = activeFilter === "all" || item.dataset.kind === activeFilter;
      const haystack = item.dataset.search || "";
      const matchesQuery = !query || haystack.indexOf(query) !== -1;
      const shouldShow = matchesKind && matchesQuery;
      item.classList.toggle("is-hidden", !shouldShow);
      if (shouldShow) visible += 1;
    });

    if (pubCount) {
      pubCount.textContent = visible + (visible === 1 ? " paper" : " papers");
    }
    if (pubEmpty) {
      pubEmpty.hidden = visible !== 0;
    }
  }

  if (filterButtons.length && pubItems.length) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        activeFilter = button.dataset.filter || "all";
        filterButtons.forEach(function (btn) {
          const active = btn === button;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });
        applyPublicationFilters();
      });
    });
  }

  if (searchInput && pubItems.length) {
    searchInput.addEventListener("input", applyPublicationFilters);
    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        searchInput.value = "";
        applyPublicationFilters();
        searchInput.blur();
      }
    });
  }

  applyPublicationFilters();
})();
