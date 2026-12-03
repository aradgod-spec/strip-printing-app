// حقن ألوان الوضع الليلي (الشاشة السوداء) تلقائياً
const darkCss = document.createElement("style");
darkCss.innerHTML = `
  body.dark-theme { background: #000000 !important; color: #f8fafc !important; }
  body.dark-theme .machine-box,
  body.dark-theme .sub-view,
  body.dark-theme .circle-btn,
  body.dark-theme .role-section { background: #111827 !important; color: #f8fafc !important; border-color: #334155 !important; }
  body.dark-theme .machine-tab,
  body.dark-theme .shift-tab,
  body.dark-theme .shift-time-bar,
  body.dark-theme .item-card,
  body.dark-theme .comp-num,
  body.dark-theme input,
  body.dark-theme textarea,
  body.dark-theme select,
  body.dark-theme .nav-btn { background: #1e293b !important; color: #ffffff !important; border-color: #475569 !important; }
  body.dark-theme .machine-tab.active { background: var(--primary) !important; color: #fff !important; }
  body.dark-theme .shift-tab.active { background: #15803d !important; color: #fff !important; }
  body.dark-theme .machine-header { background: #1e293b !important; }
  body.dark-theme .machine-title,
  body.dark-theme .shift-time-bar,
  body.dark-theme .circle-label { color: #f8fafc !important; }
  body.dark-theme .role-header { background: #064e3b !important; color: #6ee7b7 !important; }
  body.dark-theme .slot-row { border-color: #1e293b !important; }
  body.dark-theme .back-btn { background: #334155 !important; color: #fff !important; }
`;
document.head.appendChild(darkCss);

function toggleDarkMode() {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("strip_dark_mode", isDark ? "1" : "0");
  const btn = document.getElementById("darkBtn");
  if (btn) btn.innerText = isDark ? "☀️" : "🌙";
}

// تفعيل الوضع الليلي تلقائياً إذا كان محفوظاً مسبقاً
if (localStorage.getItem("strip_dark_mode") === "1") {
  document.body.classList.add("dark-theme");
  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("darkBtn");
    if (btn) btn.innerText = "☀️";
  });
}

