const darkCss = document.createElement("style");
darkCss.innerHTML = `
  body.dark-theme {
    background: #0f172a !important;
    color: #ffffff !important;
  }

  /* الواجهات والبطاقات الرئيسية بلون الأزرق الليلي */
  body.dark-theme .machine-box,
  body.dark-theme .sub-view,
  body.dark-theme .circle-btn,
  body.dark-theme .role-section,
  body.dark-theme .item-card,
  body.dark-theme .machine-header,
  body.dark-theme .shift-time-bar {
    background: #1d4ed8 !important;
    color: #ffffff !important;
    border-color: #1e3a8a !important;
  }

  /* إصلاح جدول الصفحة الرئيسية المطبوع في الوضع الليلي مع الحفاظ على نفس الهيكل */
  body.dark-theme .compact-schedule {
    background: #0f172a !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
  }

  body.dark-theme .compact-schedule-title,
  body.dark-theme .compact-shift-header,
  body.dark-theme .compact-schedule-footer {
    background: #1e3a8a !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
  }

  body.dark-theme .compact-schedule-meta {
    background: #172554 !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
  }

  body.dark-theme .compact-shift-column,
  body.dark-theme .compact-role {
    border-color: #3b82f6 !important;
  }

  /* عناوين الوظائف داخل الجدول (مشغل آلة، مساعد فني...) */
  body.dark-theme .compact-role-title {
    background: #065f46 !important;
    color: #ffffff !important;
    border-color: #10b981 !important;
  }

  /* خانات أسماء الموظفين */
  body.dark-theme .compact-person {
    background: #111827 !important;
    color: #ffffff !important;
    border-color: #334155 !important;
    font-weight: 700 !important;
  }

  /* مربعات الأرقام الوظيفية */
  body.dark-theme .compact-comp {
    background: #1e40af !important;
    color: #fde047 !important; /* رقم أصفر فاتح عالي الوضوح */
    border: 1px solid #60a5fa !important;
    font-weight: 800 !important;
  }

  body.dark-theme .compact-empty {
    color: #94a3b8 !important;
  }

  /* العناوين الرئيسية والعناوين الداخلية باللون الأزرق الداكن */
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
    color: #ffffff !important;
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
    background: #1e40af !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
  }

  body.dark-theme input::placeholder,
  body.dark-theme textarea::placeholder {
    color: #bfdbfe !important;
  }

  body.dark-theme .machine-tab.active,
  body.dark-theme .shift-tab.active,
  body.dark-theme .qnav-chip.active-chip {
    background: #1e3a8a !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
  }

  body.dark-theme .qnav-chip,
  body.dark-theme .role-badge,
  body.dark-theme .sm-btn,
  body.dark-theme .submit-btn {
    background: #1e3a8a !important;
    color: #ffffff !important;
    border-color: #60a5fa !important;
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
    color: #ffffff !important;
  }

  body.dark-theme .del-btn {
    background: #991b1b !important;
    color: #ffffff !important;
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
