(function () {
  // 1. تنسيق ترتيب الصفحة + الشريط العلوي بدون قص أو تداخل + حركة التوهج والانقلاب
  const navCss = document.createElement("style");
  navCss.innerHTML = `
    #homeView:not(.hidden) {
      display: flex;
      flex-direction: column;
    }
    #homeView.hidden,
    #homeView[style*="display: none"] {
      display: none !important;
    }
    #homeView .circle-grid {
      order: 1 !important;
      display: grid !important;
      grid-template-columns: repeat(3, 1fr) !important;
      gap: 12px 8px !important;
      margin-bottom: 14px !important;
      perspective: 800px;
    }
    #homeView .machine-box {
      order: 2 !important;
    }
    .circle-item.admin-center-slot {
      grid-column: 1 / -1 !important;
      justify-self: center !important;
      margin-top: 4px !important;
    }
    .circle-item.admin-center-slot .circle-btn {
      width: 68px !important;
      height: 68px !important;
      border-width: 3px !important;
    }
    /* إصلاح قص وتداخل الشريط العلوي بالكامل */
    #quickTopNavBar {
      display: flex;
      align-items: center;
      gap: 8px;
      overflow-x: auto;
      overflow-y: visible;
      min-height: 48px;
      height: auto;
      padding: 8px 12px;
      margin: 0;
      background: #0f172a;
      border-bottom: 2px solid #16a34a;
      position: sticky;
      top: var(--header-height, 68px);
      z-index: 9990;
      scrollbar-width: none;
      box-sizing: border-box;
    }
    #quickTopNavBar::-webkit-scrollbar { display: none; }
    .qnav-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 20px;
      padding: 7px 14px;
      line-height: 1.3;
      font-size: 0.78rem;
      font-weight: 800;
      white-space: nowrap;
      cursor: pointer;
      flex-shrink: 0;
    }
    .qnav-chip.active-chip {
      background: #15803d;
      border-color: #4ade80;
      color: #ffffff;
    }
    @keyframes flipGlowTouch {
      0% { transform: rotateY(0deg) scale(1); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
      50% { transform: rotateY(180deg) scale(1.1); box-shadow: 0 0 20px 6px rgba(34, 197, 94, 0.85); }
      100% { transform: rotateY(360deg) scale(1); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
    }
    .circle-btn.flip-glow-now { animation: flipGlowTouch 0.55s ease-in-out !important; }
  `;
  document.head.appendChild(navCss);

  // دالة تنظيف وحذف الأزرار والأيقونات الزائدة من أي مكان في الصفحة
  function removeUnwantedButtons() {
    const unwantedTexts = ["دائرة الإنتاج", "تقرير الإنتاج", "إرسال إلى الإنتاج", "إرسال إلى تقرير الإنتاج"];
    document.querySelectorAll("button, a, .circle-item, .qnav-chip").forEach(el => {
      const txt = (el.innerText || el.textContent || "").trim();
      if (unwantedTexts.some(bad => txt.includes(bad))) {
        el.remove();
      }
    });
  }

  // ضبط ارتفاع الترويسة تلقائياً لمنع تداخل الشريط مع أعلى الصفحة
  function syncHeaderOffset() {
    const header = document.querySelector("header");
    const nav = document.getElementById("quickTopNavBar");
    if (!header || !nav) return;

    const headerStyle = window.getComputedStyle(header);
    const hHeight = header.offsetHeight || 68;

    if (headerStyle.position === "fixed" || headerStyle.position === "sticky") {
      document.documentElement.style.setProperty("--header-height", hHeight + "px");
      nav.style.top = hHeight + "px";
      if (headerStyle.position === "fixed") {
        nav.style.position = "fixed";
        nav.style.left = "0";
        nav.style.right = "0";
        document.body.style.paddingTop = (hHeight + nav.offsetHeight + 8) + "px";
      }
    } else {
      nav.style.top = "0px";
    }
  }

  // 2. إعادة ترتيب الأيقونات وإزالة أيقونة دائرة الإنتاج الزائدة
  function reorderHomeCircles() {
    removeUnwantedButtons();
    const grid = document.querySelector("#homeView .circle-grid");
    if (!grid) return;

    const remainingItems = Array.from(grid.querySelectorAll(".circle-item"));
    const findByText = (txt) => remainingItems.find(el => el.innerText.includes(txt));
    const ordered = [
      findByText("قائد الآلة"),
      findByText("وحدة التغذية"),
      findByText("الصيانة"),
      findByText("التقارير"),
      findByText("القرارات"),
      findByText("المسؤول")
    ].filter(Boolean);

    ordered.forEach(item => {
      if (item.innerText.includes("المسؤول")) item.classList.add("admin-center-slot");
      grid.appendChild(item);
    });
    const customWrap = document.getElementById("customIconsGrid");
    if (customWrap) grid.appendChild(customWrap);
  }

  // 3. بناء الشريط العلوي + إخفاؤه تلقائياً عن قسم الصيانة المعزول
  function buildQuickTopNav() {
    if (window.isMaintenanceOnly || sessionStorage.getItem("isMaintenanceOnly") === "true") {
      const existing = document.getElementById("quickTopNavBar");
      if (existing) existing.style.display = "none";
      return;
    }
    if (document.getElementById("quickTopNavBar")) return;
    const header = document.querySelector("header");
    if (!header) return;

    const nav = document.createElement("div");
    nav.id = "quickTopNavBar";

    const tabs = [
      { label: "🏠 الرئيسية", fn: () => { if (typeof goHome === "function") goHome(); } },
      { label: "🎛️ قائد الآلة", fn: () => { if (typeof openShiftReport === "function") openShiftReport(); } },
      { label: "🔄 وحدة التغذية", fn: () => { if (typeof openView === "function") openView("feederView"); } },
      { label: "🛠️ الصيانة", fn: () => { if (typeof openView === "function") openView("maintView"); } },
      { label: "📝 التقارير", fn: () => { if (typeof openView === "function") openView("reportsView"); } },
      { label: "⚖️ القرارات", fn: () => { if (typeof openView === "function") openView("decisionsView"); } },
      { label: "👑 المسؤول", fn: () => { if (typeof openAdminPanel === "function") openAdminPanel(); else if (typeof openAdminView === "function") openAdminView(); } }
    ];

    tabs.forEach((t, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qnav-chip" + (idx === 0 ? " active-chip" : "");
      btn.innerText = t.label;
      btn.onclick = () => {
        document.querySelectorAll(".qnav-chip").forEach(c => c.classList.remove("active-chip"));
        btn.classList.add("active-chip");
        t.fn();
      };
      nav.appendChild(btn);
    });

    header.insertAdjacentElement("afterend", nav);
    syncHeaderOffset();
  }

  // 4. حركة التوهج والانقلاب البصرية
  document.addEventListener("click", (e) => {
    const cBtn = e.target.closest(".circle-item")?.querySelector(".circle-btn");
    if (cBtn) {
      cBtn.classList.remove("flip-glow-now");
      void cBtn.offsetWidth;
      cBtn.classList.add("flip-glow-now");
    }
  }, true);

  function initSafeNav() {
    reorderHomeCircles();
    buildQuickTopNav();
    removeUnwantedButtons();
    // تكرار الفحص بعد ثانية واحدة لحذف أي زر يضيفه ملف آخر متأخراً مثل pro_report.js
    setTimeout(removeUnwantedButtons, 800);
    syncHeaderOffset();
  }

  window.addEventListener("resize", syncHeaderOffset);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSafeNav);
  } else {
    initSafeNav();
  }
})();
