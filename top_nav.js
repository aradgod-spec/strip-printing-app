(function () {
  // 1. تنسيق ترتيب الأيقونات، تمركز أيقونة المسؤول في المنتصف بالأسفل، وحركة التوهج والانقلاب عند اللمس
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

    /* تمركز أيقونة المسؤول في الصف الأخير بالمنتصف بشكل لائق */
    .circle-item.admin-center-slot {
      grid-column: 1 / -1 !important;
      justify-self: center !important;
      margin-top: 4px !important;
    }
    .circle-item.admin-center-slot .circle-btn {
      width: 68px !important;
      height: 68px !important;
      border-width: 3px !important;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);
    }

    /* الشريط العلوي السريع */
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
    #quickTopNavBar::-webkit-scrollbar { display: none; }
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

    /* حركة التوهج والانقلاب عند اللمس (3D Flip + Glow) */
    @keyframes flipGlowTouch {
      0% { transform: rotateY(0deg) scale(1); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
      50% { transform: rotateY(180deg) scale(1.1); box-shadow: 0 0 20px 6px rgba(34, 197, 94, 0.85); }
      100% { transform: rotateY(360deg) scale(1); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
    }
    .circle-btn { animation: none !important; transform-style: preserve-3d; }
    .circle-btn.flip-glow-now { animation: flipGlowTouch 0.55s ease-in-out !important; }
  `;
  document.head.appendChild(navCss);

  // 2. إعادة ترتيب الأيقونات: دائرة الإنتاج أولاً، والمسؤول في المنتصف بالأسفل
  function reorderHomeCircles() {
    const grid = document.querySelector("#homeView .circle-grid");
    if (!grid) return;
    const items = Array.from(grid.querySelectorAll(".circle-item"));
    if (!items.length) return;

    const findByText = (txt) => items.find(el => el.innerText.includes(txt));
    const ordered = [
      findByText("دائرة الإنتاج") || findByText("تقرير الإنتاج"),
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

  // 3. دالة فتح أي شاشة بوضوح وإلغاء أي إخفاء سابق
  function forceNavigate(targetId, customFn) {
    const home = document.getElementById("homeView");
    document.querySelectorAll(".sub-view").forEach(v => {
      v.classList.remove("active");
      v.classList.add("hidden");
      v.style.display = "none";
    });

    if (targetId === "homeView") {
      if (home) {
        home.classList.remove("hidden");
        home.style.display = "flex";
      }
      if (typeof renderSchedule === "function") renderSchedule();
      return;
    }

    if (home) {
      home.classList.add("hidden");
      home.style.display = "none";
    }

    if (typeof customFn === "function") {
      customFn();
    }

    const el = document.getElementById(targetId);
    if (el) {
      el.classList.remove("hidden");
      el.classList.add("active");
      el.style.display = "block";
    }

    if (targetId === "decisionsView") {
      const decForm = document.getElementById("decFormBox");
      if (decForm) decForm.style.display = window.isAdmin ? "block" : "none";
      if (typeof renderDecisions === "function") renderDecisions();
    }
    if (targetId === "reportsView" && typeof renderReports === "function") renderReports();
    if (targetId === "feederView" && typeof renderFeeder === "function") renderFeeder();
    if (targetId === "maintView" && typeof renderMaint === "function") renderMaint();
    if (targetId === "settingsView" && typeof renderSettings === "function") renderSettings();
  }

  window.openView = (id) => forceNavigate(id);
  window.goHome = () => forceNavigate("homeView");

  // 4. فتح لوحة المسؤول وتفعيل جميع الأزرار التي بداخلها
  function openAdminReliable() {
    const validPin = (typeof appState !== "undefined" && appState.adminPin) ? appState.adminPin : "1234";
    if (!window.isAdmin) {
      const pin = prompt("أدخل الرقم السري للمسؤول:");
      if (pin === null) return;
      if (pin.trim() !== String(validPin).trim()) {
        alert("الرقم السري غير صحيح ❌");
        return;
      }
      window.isAdmin = true;
    }

    const rb = document.getElementById("roleBtn");
    if (rb) rb.innerText = "مسؤول 🔓";
    const sb = document.getElementById("settingsBtn");
    if (sb) sb.style.display = "inline-block";

    forceNavigate("adminPanelView");
    if (typeof applyAllUI === "function") applyAllUI();

    const panel = document.getElementById("adminPanelView");
    if (panel) {
      panel.querySelectorAll("button").forEach(btn => {
        const txt = btn.innerText || "";
        if (txt.includes("رجوع")) {
          btn.onclick = () => forceNavigate("homeView");
        } else if (txt.includes("تعديل الجداول")) {
          btn.onclick = () => {
            forceNavigate("homeView");
            setTimeout(() => {
              const box = document.querySelector(".machine-box");
              if (box) box.scrollIntoView({ behavior: "smooth" });
            }, 100);
          };
        } else if (txt.includes("سجل الموظفين")) {
          btn.onclick = () => {
            if (typeof openEmployeesModal === "function") openEmployeesModal();
            else {
              const inp = document.getElementById("newEmpName");
              if (inp) inp.focus();
            }
          };
        } else if (txt.includes("الإعدادات") || txt.includes("الرقم السري")) {
          btn.onclick = () => forceNavigate("settingsView");
        } else if (txt.includes("إرسال تقرير")) {
          btn.onclick = () => forceNavigate("shiftReportView", window.openShiftReport);
        }
      });
    }
  }

  window.openAdminView = openAdminReliable;

  // 5. بناء الشريط العلوي السريع
  function buildQuickTopNav() {
    if (document.getElementById("quickTopNavBar")) return;
    const header = document.querySelector("header");
    if (!header) return;

    const nav = document.createElement("div");
    nav.id = "quickTopNavBar";

    const tabs = [
      { label: "🏠 الرئيسية", fn: () => forceNavigate("homeView") },
      { label: "📊 دائرة الإنتاج", fn: () => forceNavigate("shiftReportView", window.openShiftReport) },
      { label: "🎛️ قائد الآلة", fn: () => forceNavigate("shiftReportView", window.openShiftReport) },
      { label: "🔄 وحدة التغذية", fn: () => forceNavigate("feederView") },
      { label: "🛠️ الصيانة", fn: () => forceNavigate("maintView") },
      { label: "📝 التقارير", fn: () => forceNavigate("reportsView") },
      { label: "⚖️ القرارات", fn: () => forceNavigate("decisionsView") },
      { label: "👑 المسؤول", fn: () => openAdminReliable() }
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

  // 6. تفعيل حركة التوهج والانقلاب عند اللمس + ضمان فتح أيقونة المسؤول
  document.addEventListener("click", (e) => {
    const circleItem = e.target.closest(".circle-item");
    if (circleItem) {
      const cBtn = circleItem.querySelector(".circle-btn");
      if (cBtn) {
        cBtn.classList.remove("flip-glow-now");
        void cBtn.offsetWidth;
        cBtn.classList.add("flip-glow-now");
      }
      if (circleItem.innerText.includes("المسؤول")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setTimeout(openAdminReliable, 250);
      }
    }
  }, true);

  function initTopNavSystem() {
    reorderHomeCircles();
    buildQuickTopNav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTopNavSystem);
  } else {
    initTopNavSystem();
  }
})();
