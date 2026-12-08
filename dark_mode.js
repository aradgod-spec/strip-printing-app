const darkCss = document.createElement("style");
darkCss.innerHTML = `
  body.dark-theme {
    background: #2563eb !important;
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
    color: #1e3a8a !important;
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
  body.dark-theme .empty-name,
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
