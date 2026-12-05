(function () {
  // 1. تنسيق ترتيب الصفحة (الأيقونات فوق الجدول) + الشريط العلوي + الحركة الدائرية للأيقونات
  const navCss = document.createElement("style");
  navCss.innerHTML = `
    #homeView {
      display: flex;
      flex-direction: column;
    }
    #homeView[style*="display: none"] {
      display: none !important;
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
      z-index: 9999;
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
      padding: 6px 12px;
      font-size: 0.75rem;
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

    /* الحركة الدائرية للأيقونات: نبض وتوهج مستمر + دوران كامل 360 درجة عند اللمس */
    @keyframes circlePulseRing {
      0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.45); }
      50% { transform: scale(1.04); box-shadow: 0 0 12px 4px rgba(22, 163, 74, 0.2); }
      100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.45); }
    }
    @keyframes spinOnce360 {
      0% { transform: rotate(0deg) scale(1.08); }
      100% { transform: rotate(360deg) scale(1); }
    }
    .circle-btn {
      animation: circlePulseRing 3s infinite ease-in-out;
      transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .circle-item:active .circle-btn,
    .circle-btn.spinning-now {
      animation: spinOnce360 0.65s ease-in-out !important;
    }
  `;
  document.head.appendChild(navCss);

  // 2. دالة التنقل المضمون بين الشاشات
  function forceNavigate(targetId, customFn) {
    const home = document.getElementById("homeView");
    document.querySelectorAll(".sub-view").forEach(v => {
      v.classList.remove("active");
      v.style.display = "none";
    });

    if (targetId === "homeView") {
      if (home) { home.classList.remove("hidden"); home.style.display = "flex"; }
      return;
    }

    if (home) { home.classList.add("hidden"); home.style.display = "none"; }

    if (typeof customFn === "function") {
      customFn();
    } else if (typeof openView === "function") {
      openView(targetId);
    }

    const el = document.getElementById(targetId);
    if (el) {
      el.classList.add("active");
      el.style.display = "block";
    }
  }

  // 3. بناء الشريط العلوي السريع
  function buildQuickTopNav() {
    if (document.getElementById("quickTopNavBar")) return;
    const header = document.querySelector("header");
    if (!header) return;

    const nav = document.createElement("div");
    nav.id = "quickTopNavBar";

    const tabs = [
      { label: "🏠 الرئيسية", fn: () => forceNavigate("homeView") },
      { label: "👑 المسؤول", fn: () => { if (typeof openAdminView === "function") openAdminView(); } },
      { label: "🎛️ قائد الآلة", fn: () => forceNavigate("shiftReportView", window.openShiftReport) },
      { label: "🔄 وحدة التغذية", fn: () => forceNavigate("feederView") },
      { label: "🛠️ الصيانة", fn: () => forceNavigate("maintView") },
      { label: "📝 التقارير", fn: () => forceNavigate("reportsView") },
      { label: "⚖️ القرارات", fn: () => forceNavigate("decisionsView") },
      { label: "📊 دائرة الإنتاج", fn: () => forceNavigate("shiftReportView", window.openShiftReport) }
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
  }

  // 4. تفعيل الدوران الكامل 360 درجة عند لمس أي أيقونة
  document.addEventListener("click", (e) => {
    const cBtn = e.target.closest(".circle-item")?.querySelector(".circle-btn");
    if (cBtn) {
      cBtn.classList.remove("spinning-now");
      void cBtn.offsetWidth;
      cBtn.classList.add("spinning-now");
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildQuickTopNav);
  } else {
    buildQuickTopNav();
  }
})();
