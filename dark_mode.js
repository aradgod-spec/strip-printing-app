const darkCss = document.createElement("style");
darkCss.innerHTML = `
  body.dark-theme {
    background: #06140e !important;
    color: #f8fafc !important;
  }

  /* البطاقات الرئيسية بتدرج أخضر داكن مريح للعين */
  body.dark-theme .machine-box,
  body.dark-theme .sub-view,
  body.dark-theme .circle-btn,
  body.dark-theme .role-section {
    background: #0d261b !important;
    color: #ffffff !important;
    border-color: #166534 !important;
  }

  /* مربعات الإدخال والأزرار باللون الأخضر الداكن المريح والكتابة بيضاء */
  body.dark-theme .machine-tab,
  body.dark-theme .shift-tab,
  body.dark-theme .shift-time-bar,
  body.dark-theme .item-card,
  body.dark-theme .comp-num,
  body.dark-theme input,
  body.dark-theme textarea,
  body.dark-theme select,
  body.dark-theme .nav-btn {
    background: #14532d !important;
    color: #ffffff !important;
    border-color: #22c55e !important;
  }

  body.dark-theme input::placeholder,
  body.dark-theme textarea::placeholder {
    color: #bbf7d0 !important;
  }

  body.dark-theme .machine-tab.active {
    background: #1e3a8a !important;
    color: #ffffff !important;
  }
  body.dark-theme .shift-tab.active {
    background: #16a34a !important;
    color: #ffffff !important;
  }

  body.dark-theme .machine-header {
    background: #14532d !important;
  }
  body.dark-theme .machine-title,
  body.dark-theme .shift-time-bar,
  body.dark-theme .circle-label {
    color: #ffffff !important;
  }
  body.dark-theme .role-header {
    background: #166534 !important;
    color: #ffffff !important;
  }
  body.dark-theme .slot-row {
    border-color: #166534 !important;
    color: #ffffff !important;
  }
  body.dark-theme .back-btn {
    background: #166534 !important;
    color: #ffffff !important;
  }

  /* مربعات التقرير باللون الأخضر الفاتح المريح مع كتابة سوداء واضحة 100% */
  body.dark-theme #shiftReportContainer div[style*="background:#eff6ff"],
  body.dark-theme #shiftReportContainer div[style*="background:#dcfce7"],
  body.dark-theme #shiftReportContainer div[style*="background:#f8fafc"],
  body.dark-theme #shiftReportContainer div[style*="background:#e2e8f0"],
  body.dark-theme #shiftReportContainer div[style*="background:#fee2e2"],
  body.dark-theme #shiftReportContainer div[style*="background:#fef3c7"] {
    background: #dcfce7 !important;
    color: #0f172a !important;
    border-color: #4ade80 !important;
  }

  body.dark-theme #prCrewBox,
  body.dark-theme #prCrewBox div,
  body.dark-theme #prCrewBox b,
  body.dark-theme #prCrewBox code,
  body.dark-theme #shiftReportContainer div[style*="background:#dcfce7"] label,
  body.dark-theme #shiftReportContainer div[style*="background:#dcfce7"] small,
  body.dark-theme #shiftReportContainer div[style*="background:#dcfce7"] strong {
    color: #0f172a !important;
  }

  body.dark-theme #shiftReportContainer > div > label {
    color: #bbf7d0 !important;
  }
`;
document.head.appendChild(darkCss);

function toggleDarkMode() {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("strip_dark_mode", isDark ? "1" : "0");
  const btn = document.getElementById("darkBtn");
  if (btn) btn.innerText = isDark ? "☀️" : "🌙";
}

if (localStorage.getItem("strip_dark_mode") === "1") {
  document.body.classList.add("dark-theme");
  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("darkBtn");
    if (btn) btn.innerText = "☀️";
  });
}
