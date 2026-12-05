(function () {
  // 1. ترتيب الأيقونات فوق الجدول دون منع إخفاء الشاشة الرئيسية عند فتح أي صفحة فرعية
  const navCss = document.createElement("style");
  navCss.innerHTML = `
    #homeView:not(.hidden) {
      display: flex;
      flex-direction: column;
    }
    #homeView .circle-grid {
      order: 1;
      margin-bottom: 14px;
    }
    #homeView .machine-box {
      order: 2;
    }
    #quickTopNavBar {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding: 8px 10px;
      background: #0f172a;
      border-bottom: 2px solid #16a34a;
      position: sticky;
      top: 0;
      z-index: 999;
      scrollbar-width: none;
    }
    #quickTopNavBar::-webkit-scrollbar {
      display: none;
    }
    .qnav-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 20px;
      padding: 5px 11px;
      font-size: 0.74rem;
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
  `;
  document.head.appendChild(navCss);

  // دالة مساعدة مضمونة لفتح أي شاشة وإخفاء الباقي
  function switchTabSafely(viewId) {
    const home = document.getElementById("homeView");
    document.querySelectorAll(".sub-view").forEach(v => {
      v.classList.remove("active");
      v.style.display = "none";
    });
    if (viewId === "homeView") {
      if (home) { home.classList.remove("hidden"); home.style.display = "flex"; }
      if (typeof goHome === "function") goHome();
    } else {
      if (home) { home.classList.add("hidden"); home.style.display = "none"; }
      if (typeof openView === "function") {
        openView(viewId);
      } else {
        const target = document.getElementById(viewId);
        if (target) { target.classList.add("active"); target.style.display = "block"; }
      }
    }
  }

  // 2. بناء شريط التنقل العلوي للتقليب السريع بين جميع الأيقونات
  function buildQuickTopNav() {
    if (document.getElementById("quickTopNavBar")) return;
    const header = document.querySelector("header");
    if (!header) return;

    const nav = document.createElement("div");
    nav.id = "quickTopNavBar";

    const tabs = [
      { label: "🏠 الرئيسية", action: () => switchTabSafely("homeView") },
      { label: "👑 المسؤول", action: () => { if (typeof openAdminView === "function") openAdminView(); } },
      { label: "🎛️ قائد الآلة", action: () => { if (typeof openShiftReport === "function") openShiftReport(); } },
      { label: "🔄 وحدة التغذية", action: () => switchTabSafely("feederView") },
      { label: "🛠️ الصيانة", action: () => switchTabSafely("maintView") },
      { label: "📝 التقارير", action: () => switchTabSafely("reportsView") },
      { label: "⚖️ القرارات", action: () => switchTabSafely("decisionsView") },
      { label: "📊 دائرة الإنتاج", action: () => { if (typeof openShiftReport === "function") openShiftReport(); } }
    ];

    tabs.forEach((t, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qnav-chip" + (idx === 0 ? " active-chip" : "");
      btn.innerText = t.label;
      btn.onclick = () => {
        document.querySelectorAll(".qnav-chip").forEach(c => c.classList.remove("active-chip"));
        btn.classList.add("active-chip");
        t.action();
      };
      nav.appendChild(btn);
    });

    header.insertAdjacentElement("afterend", nav);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildQuickTopNav);
  } else {
    buildQuickTopNav();
  }
})();
