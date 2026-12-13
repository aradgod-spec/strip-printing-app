const darkCss = document.createElement("style");
darkCss.innerHTML = `
  body.dark-theme {
    background: #0b1120 !important;
    color: #f1f5f9 !important;
  }

  /* الواجهات والبطاقات الرئيسية بلون كحلي هادئ ومتناسق */
  body.dark-theme .machine-box,
  body.dark-theme .sub-view,
  body.dark-theme .circle-btn,
  body.dark-theme .role-section,
  body.dark-theme .item-card,
  body.dark-theme .machine-header,
  body.dark-theme .shift-time-bar {
    background: #1e293b !important;
    color: #f8fafc !important;
    border-color: #334155 !important;
  }

  /* جدول الصفحة الرئيسية المطبوع بألوان متناسقة ومريحة للعين */
  body.dark-theme .compact-schedule {
    background: #0f172a !important;
    color: #f8fafc !important;
    border-color: #334155 !important;
  }

  /* رأس الجدول وأعمدة الورديات (الصباح، المساء، الليل) */
  body.dark-theme .compact-schedule-title,
  body.dark-theme .compact-shift-header,
  body.dark-theme .compact-schedule-footer {
    background: #1e3a8a !important;
    color: #ffffff !important;
    border-color: #334155 !important;
  }

  body.dark-theme .compact-schedule-meta {
    background: #172554 !important;
    color: #e2e8f0 !important;
    border-color: #334155 !important;
  }

  body.dark-theme .compact-shift-column,
  body.dark-theme .compact-role {
    border-color: #334155 !important;
  }

  /* عناوين الوظائف داخل الجدول (درجة أزرق-رمادي هادئة ومتناسقة مع الهيدر) */
  body.dark-theme .compact-role-title {
    background: #1e293b !important;
    color: #93c5fd !important;
    border-color: #334155 !important;
  }

  /* خانات أسماء الموظفين */
  body.dark-theme .compact-person {
    background: #0f172a !important;
    color: #f8fafc !important;
    border-color: #1e293b !important;
    font-weight: 600 !important;
  }

  /* مربعات الأرقام الوظيفية (لون سماوي هادئ بدلاً من الأصفر الفاقع) */
  body.dark-theme .compact-comp {
    background: #172554 !important;
    color: #7dd3fc !important;
    border: 1px solid #1d4ed8 !important;
    font-weight: 700 !important;
  }

  body.dark-theme .compact-empty {
    color: #64748b !important;
  }

  /* العناوين الرئيسية */
  body.dark-theme header,
  body.dark-theme #quickTopNavBar,
  body.dark-theme h1,
  body.dark-theme h2,
  body.dark-theme h3,
  body.dark-theme .role-header {
    background: #1e3a8a !important;
    color: #ffffff !important;
  }

  body.dark-theme .machine-title,
  body.dark-theme .circle-label,
  body.dark-theme .back-bar strong,
  body.dark-theme #assignTitle {
    color: #f8fafc !important;
  }

  /* صناديق الإدخال والأزرار */
  body.dark-theme .machine-tab,
  body.dark-theme .shift-tab,
  body.dark-theme .comp-num,
  body.dark-theme input,
  body.dark-theme textarea,
  body.dark-theme select,
  body.dark-theme .nav-btn,
  body.dark-theme .back-btn {
    background: #1e293b !important;
    color: #f8fafc !important;
    border-color: #475569 !important;
  }

  body.dark-theme input::placeholder,
  body.dark-theme textarea::placeholder {
    color: #94a3b8 !important;
  }

  body.dark-theme .machine-tab.active,
  body.dark-theme .shift-tab.active,
  body.dark-theme .qnav-chip.active-chip {
    background: #2563eb !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
  }

  body.dark-theme .qnav-chip,
  body.dark-theme .role-badge,
  body.dark-theme .sm-btn,
  body.dark-theme .submit-btn {
    background: #1e3a8a !important;
    color: #ffffff !important;
    border-color: #3b82f6 !important;
  }

  body.dark-theme .slot-row,
  body.dark-theme .sync-status,
  body.dark-theme p,
  body.dark-theme label,
  body.dark-theme small,
  body.dark-theme b,
  body.dark-theme strong,
  body.dark-theme code,
  body.dark-theme span {
    color: #f1f5f9 !important;
  }

  body.dark-theme .del-btn {
    background: #7f1d1d !important;
    color: #fecaca !important;
  }
  /* تنسيق دائرة الإنتاج بالأخضر الغامق والفاتح */
  body.dark-theme #productionView table,
  body.dark-theme .production-table,
  body.dark-theme table {
    background-color: #06281e !important;
    border-color: #10b981 !important;
  }

  body.dark-theme table td,
  body.dark-theme table td div,
  body.dark-theme table td span {
    background-color: #0b3b2d !important;
    color: #a7f3d0 !important;
    border-color: #047857 !important;
    font-weight: 700 !important;
  }

  body.dark-theme table td:first-child,
  body.dark-theme table th:first-child {
    background-color: #064e3b !important;
    color: #ecfdf5 !important;
    font-weight: 800 !important;
  }

  body.dark-theme table th {
    background-color: #047857 !important;
    color: #ffffff !important;
    border-color: #10b981 !important;
  }

  body.dark-theme #productionView div[style*="background"],
  body.dark-theme .sub-view div[style*="background"] {
    background-color: #063729 !important;
    color: #d1fae5 !important;
    border-color: #059669 !important;
  }

   body.dark-theme td[id^="qcell_"][style*="dc2626"],
  body.dark-theme td[id^="qcell_"][style*="220, 38, 38"] {
    background-color: #dc2626 !important;
    color: #ffffff !important;
    font-weight: 800 !important;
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
