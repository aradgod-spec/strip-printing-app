(function () {
  // 1. تنسيق ترتيب الصفحة: الأيقونات في الأعلى والجدول في الأسفل + الشريط العلوي السريع
  const navCss = document.createElement("style");
  navCss.innerHTML = `
    #homeView {
      display: flex !important;
      flex-direction: column !important;
    }
    #homeView .circle-grid {
      order: 1 !important;
      margin-bottom: 14px !important;
    }
    #homeView .machine-box {
      order: 2 !important;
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

  // 2. بناء شريط التنقل العلوي للتقليب السريع بين جميع الأيقونات
  function buildQuickTopNav() {
    if (document.getElementById("quickTopNavBar")) return;
    const header = document.querySelector("header");
    if (!header) return;

    const nav = document.createElement("div");
    nav.id = "quickTopNavBar";

    const tabs = [
      { label: "🏠 الرئيسية", action: () => { if (typeof goHome === "function") goHome(); } },
      { label: "👑 المسؤول", action: () => { if (typeof openAdminView === "function") openAdminView(); } },
      { label: "🎛️ قائد الآلة", action: () => { if (typeof openShiftReport === "function") openShiftReport(); } },
      { label: "🔄 وحدة التغذية", action: () => { if (typeof openView === "function") openView("feederView"); } },
      { label: "🛠️ الصيانة", action: () => { if (typeof openView === "function") openView("maintView"); } },
      { label: "📝 التقارير", action: () => { if (typeof openView === "function") openView("reportsView"); } },
      { label: "⚖️ القرارات", action: () => { if (typeof openView === "function") openView("decisionsView"); } },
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

