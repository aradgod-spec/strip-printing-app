window.launchAdmin = function () {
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

  if (typeof buildMasterAdminScreen === "function") {
    buildMasterAdminScreen();
    switchScreen("masterAdminScreen");
    return;
  }

  const home = document.getElementById("homeView");
  if (home) home.style.display = "none";
  document.querySelectorAll(".sub-view").forEach(v => { v.style.display = "none"; v.classList.remove("active"); });
  const panel = document.getElementById("adminPanelView") || document.getElementById("adminView");
  if (panel) {
    panel.classList.add("active");
    panel.style.display = "block";
  }
  if (typeof applyAllUI === "function") applyAllUI();
};

window.openAdminView = window.launchAdmin;

document.addEventListener("click", function (e) {
  const item = e.target.closest(".circle-item, #roleBtn");
  if (!item) return;
  if (item.id === "roleBtn" || item.innerText.includes("المسؤول")) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (item.id === "roleBtn" && window.isAdmin) {
      window.isAdmin = false;
      item.innerText = "موظف 🔒";
      if (typeof goHome === "function") goHome();
    } else {
      window.launchAdmin();
    }
  }
}, true);
setInterval(() => {
  const panel = document.getElementById("adminPanelView") || document.getElementById("adminView") || document.getElementById("masterAdminScreen");
  if (!panel || !window.isAdmin) return;

  if (!document.getElementById("quickAdminSchedBtn")) {
    const btn = document.createElement("button");
    btn.id = "quickAdminSchedBtn";
    btn.className = "submit-btn";
    btn.style.cssText = "background:#15803d; margin:8px 0; font-size:0.86rem;";
    btn.innerText = "📅 تعديل الجداول وحذف/إضافة الأسماء";
    btn.onclick = () => {
      document.querySelectorAll(".sub-view").forEach(v => { v.style.display = "none"; v.classList.remove("active"); });
      const home = document.getElementById("homeView");
      if (home) home.style.display = "block";
      injectDeleteButtonsInSchedule();
    };
    panel.prepend(btn);
  }
}, 800);

function injectDeleteButtonsInSchedule() {
  if (!window.isAdmin || typeof appState === "undefined" || !appState.schedule) return;
  const m = window.curM || window.currentMachine || 0;
  const s = window.curS || window.currentShift || 0;
  const roles = (typeof roleHeaders !== "undefined") ? roleHeaders : [
    { key: "op1", title: "مشغل آلة أول" },
    { key: "asst", title: "مساعد فني" },
    { key: "daily", title: "عامل يومي" },
    { key: "sticker", title: "عامل ستيكر" }
  ];

  const grid = document.getElementById("scheduleGrid");
  if (!grid) return;

  grid.innerHTML = roles.map(role => {
    const key = `m${m}_s${s}_${role.key}`;
    const list = appState.schedule[key] || [];
    const rows = list.map((emp, idx) => `
      <div class="slot-row" style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid var(--border);">
        <div><strong>${idx + 1}. ${emp.name}</strong> <span class="comp-num">${emp.comp}</span></div>
        <button class="del-btn" onclick="delEmpNow('${key}', ${idx})">🗑️ حذف</button>
      </div>`).join("");

    return `
      <div class="role-section" style="margin-bottom:8px; border-radius:8px; overflow:hidden; border:1px solid var(--border);">
        <div class="role-header" style="padding:6px 10px; font-weight:800; display:flex; justify-content:space-between;">
          <span>${role.title}</span><span>(${list.length})</span>
        </div>
        ${rows || `<div style="padding:6px; font-size:0.75rem; color:var(--muted);">فارغ</div>`}
        <div style="display:flex; gap:4px; padding:6px; background:rgba(0,0,0,0.04);">
          <input type="text" id="addN_${key}" placeholder="الاسم..." style="margin:0; flex:2; padding:5px; font-size:0.75rem;" />
          <input type="text" id="addC_${key}" placeholder="الكمبيوتر" style="margin:0; flex:1; padding:5px; font-size:0.75rem;" />
          <button class="sm-btn" style="background:#15803d; padding:0 10px;" onclick="addEmpNow('${key}')">➕</button>
        </div>
      </div>`;
  }).join("");
}

window.delEmpNow = function(key, idx) {
  if (!confirm("حذف الموظف من الجدول؟")) return;
  appState.schedule[key].splice(idx, 1);
  if (typeof saveToCloud === "function") saveToCloud();
  injectDeleteButtonsInSchedule();
};

window.addEmpNow = function(key) {
  const n = document.getElementById(`addN_${key}`)?.value.trim();
  const c = document.getElementById(`addC_${key}`)?.value.trim() || "---";
  if (!n) return alert("اكتب الاسم أولاً");
  if (!appState.schedule[key]) appState.schedule[key] = [];
  appState.schedule[key].push({ name: n, comp: c });
  if (typeof saveToCloud === "function") saveToCloud();
  injectDeleteButtonsInSchedule();
};

document.addEventListener("click", (e) => {
  if (window.isAdmin && (e.target.closest(".machine-tab") || e.target.closest(".shift-tab"))) {
    setTimeout(injectDeleteButtonsInSchedule, 50);
  }
});

