(function () {
  "use strict";

  // 1. Light (Corporate Memphis) <-> Dark (Dark Mode) Switcher
  const THEME_KEY = "jayesh_theme_v1";
  const root = document.documentElement;
  const themeBtns = Array.from(document.querySelectorAll("[data-theme-toggle]"));

  function updateThemeButtons(theme) {
    const isDark = theme === "dark";
    themeBtns.forEach(function (btn) {
      const label = btn.querySelector("[data-theme-label]");
      const icon = btn.querySelector("[data-theme-icon]");
      btn.setAttribute("aria-pressed", String(isDark));
      if (label) {
        label.textContent = isDark ? "Light Mode" : "Dark Mode";
      }
      if (icon) {
        icon.innerHTML = isDark
          ? '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>'
          : '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>';
      }
    });
  }

  let themeTimer = null;

  function applyTheme(theme) {
    root.classList.add("is-theme-transitioning");
    if (themeTimer) clearTimeout(themeTimer);
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (err) {
      // Ignore storage errors
    }
    updateThemeButtons(theme);
    themeTimer = setTimeout(function () {
      root.classList.remove("is-theme-transitioning");
      themeTimer = null;
    }, 750);
  }

  updateThemeButtons(root.getAttribute("data-theme") || "dark");

  themeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });

  // 2. Glowing Cursor Effect (Ambient Aura + Per-Area Hover Spotlight)
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (!reduceMotion && finePointer) {
    document.addEventListener("pointermove", function (event) {
      document.body.classList.add("has-pointer");
      document.body.style.setProperty("--cursor-x", event.clientX + "px");
      document.body.style.setProperty("--cursor-y", event.clientY + "px");
    });

    const glowAreas = document.querySelectorAll(".glow-area");
    glowAreas.forEach(function (area) {
      area.addEventListener("pointermove", function (event) {
        const rect = area.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        area.style.setProperty("--gx", x + "px");
        area.style.setProperty("--gy", y + "px");
      });
    });
  }

  // 3. Mobile Navigation Drawer Toggle
  const navToggle = document.querySelector("[data-nav-toggle]");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", function () {
      const isOpen = mobileDrawer.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 4. Category Filter + Keyword Search + Clear Filters (Learning & Achievements)
  const filterGroups = document.querySelectorAll("[data-filter-group]");

  filterGroups.forEach(function (group) {
    const scope = group.getAttribute("data-filter-group");
    const list = document.querySelector('[data-filter-list="' + scope + '"]');
    const searchInput = document.querySelector('[data-search-input="' + scope + '"]');
    const countLabel = document.querySelector('[data-results-count="' + scope + '"]');
    const emptyState = document.querySelector('[data-empty-state="' + scope + '"]');
    const clearBtn = document.querySelector('[data-clear-filters="' + scope + '"]');

    if (!list) return;

    const items = Array.from(list.querySelectorAll("[data-item]"));
    const chips = Array.from(group.querySelectorAll("[data-filter]"));
    let activeCategory = "all";

    function setActiveChip(targetFilter) {
      activeCategory = targetFilter;
      chips.forEach(function (btn) {
        const isCurrent = (btn.getAttribute("data-filter") || "").toLowerCase() === activeCategory;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-pressed", String(isCurrent));
      });
    }

    function applyFilters() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visibleCount = 0;

      items.forEach(function (item) {
        const category = (item.getAttribute("data-category") || "").toLowerCase();
        const keywords = (item.getAttribute("data-keywords") || "").toLowerCase();
        const text = (item.textContent || "").toLowerCase();

        const matchesCategory = activeCategory === "all" || category === activeCategory;
        const matchesQuery = !query || keywords.includes(query) || text.includes(query);
        const show = matchesCategory && matchesQuery;

        item.classList.toggle("is-hidden", !show);
        if (show) visibleCount += 1;
      });

      if (countLabel) {
        countLabel.textContent = "Showing " + visibleCount + " of " + items.length;
      }
      if (emptyState) {
        emptyState.classList.toggle("is-hidden", visibleCount > 0);
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setActiveChip((chip.getAttribute("data-filter") || "all").toLowerCase());
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilters);
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        setActiveChip("all");
        applyFilters();
      });
    }

    applyFilters();
  });

  // 5. C++ Checklist Persistence (localStorage) on Learning page
  const STORAGE_KEY = "jayesh_cpp_checklist_v1";
  const checkboxes = Array.from(document.querySelectorAll("[data-check-id]"));
  const resetBtn = document.querySelector("[data-reset-checklist]");

  if (checkboxes.length > 0) {
    const defaultStates = {};
    checkboxes.forEach(function (box) {
      defaultStates[box.getAttribute("data-check-id")] = box.defaultChecked;
    });

    function loadChecklist() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        checkboxes.forEach(function (box) {
          const id = box.getAttribute("data-check-id");
          if (Object.prototype.hasOwnProperty.call(saved, id)) {
            box.checked = Boolean(saved[id]);
          }
        });
      } catch (err) {
        // Ignore storage errors
      }
    }

    function saveChecklist() {
      try {
        const state = {};
        checkboxes.forEach(function (box) {
          state[box.getAttribute("data-check-id")] = box.checked;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        // Ignore storage errors
      }
    }

    loadChecklist();

    checkboxes.forEach(function (box) {
      box.addEventListener("change", saveChecklist);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        checkboxes.forEach(function (box) {
          const id = box.getAttribute("data-check-id");
          box.checked = Boolean(defaultStates[id]);
        });
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
          // Ignore storage errors
        }
      });
    }
  }
})();
