window.curM = 0;
window.curS = 0;

const ROLES_LIST = [
  { key: "op1", title: "مشغل آلة أول" },
  { key: "asst", title: "مساعد فني" },
  { key: "daily", title: "عامل يومي" },
  { key: "sticker", title: "عامل ستيكر" }
];

function getMachinesArr() {
  return (typeof machineNames !== "undefined" && Array.isArray(machineNames) && machineNames.length)
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
}

// 1. دالة التنقل النظيفة التي تحافظ على زر الرجوع وتظهر الشاشة المطلوبة دائماً
window.showCleanView = function (id) {
  const home = document.getElementById("homeView");
  document.querySelectorAll(".sub-view").forEach(v => {
    v.classList.remove("active");
    v.style.display = "none";
  });

  if (id === "homeView") {
    if (home) {
      home.classList.remove("hidden");
      home.style.display = "block";
    }
    renderHomeScheduleFixed();
  } else {
    if (home) home.style.display = "none";
    const target = document.getElementById(id);
    if (target) {
      target.classList.add("active");
      target.style.display = "block";
    }
  }
};

window.goHome = () => window.showCleanView("homeView");

// 2. فتح بوابة المسؤول بالرقم السري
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

  const panel = document.getElementById("adminPanelView") || document.getElementById("adminView");
  if (panel) {
    window.showCleanView(panel.id);
    bindAllAdminPanelButtons(panel);
  }
};

window.openAdminView = window.launchAdmin;

// 3. تفعيل جميع أزرار لوحة المسؤول (الجداول، سجل الموظفين، الإعدادات، الرجوع)
function bindAllAdminPanelButtons(panel) {
  if (!panel) return;

  // زر الرجوع داخل لوحة المسؤول
  panel.querySelectorAll(".back-btn").forEach(b => {
    b.onclick = () => window.showCleanView("homeView");
  });

  // تفعيل كل الأزرار داخل لوحة المسؤول حسب نصها
  panel.querySelectorAll("button").forEach(btn => {
    const txt = btn.innerText || "";
    if (txt.includes("تعديل الجداول")) {
      btn.onclick = () => openFullAdminScheduleEditor();
    } else if (txt.includes("سجل الموظفين")) {
      btn.onclick = () => openFullEmployeesManager();
    } else if (txt.includes("الإعدادات") || txt.includes("الرقم السري")) {
      btn.onclick = () => openFullSettingsManager();
    } else if (txt.includes("إرسال تقرير")) {
      btn.onclick = () => {
        if (typeof openShiftReport === "function") openShiftReport();
        else window.showCleanView("shiftReportView");
      };
    }
  });
}

// 4. نافذة تعديل الجداول وحذف وإضافة الأسماء للمسؤول
function openFullAdminScheduleEditor() {
  const container = document.querySelector(".container");
  if (!container) return;
  let view = document.getElementById("adminSchedEditorView");
  if (!view) {
    view = document.createElement("div");
    view.id = "adminSchedEditorView";
    view.className = "sub-view";
    container.appendChild(view);
  }
  renderAdminSchedEditor();
  window.showCleanView("adminSchedEditorView");
}

function renderAdminSchedEditor() {
  const view = document.getElementById("adminSchedEditorView");
  if (!view) return;
  if (!window.appState) window.appState = { schedule: {}, employees: [], shiftTimes: ["الصباح (07:00 ص - 03:00 م)", "مساء (03:00 م - 11:00 م)", "الليل (11:00 م - 07:00 ص)"] };
  if (!appState.schedule) appState.schedule = {};

  const machines = getMachinesArr();
  const m = window.curM || 0;
  const s = window.curS || 0;
  const shifts = ["الصباح", "مساء", "الليل"];

  const mBtns = machines.map((name, i) => `
    <button type="button" onclick="window.curM=${i}; renderAdminSchedEditor();"
      style="flex:1; padding:8px 4px; border-radius:8px; font-weight:800; font-size:0.75rem; border:1.5px solid #1e3a8a;
      background:${i === m ? '#1e3a8a' : '#fff'}; color:${i === m ? '#fff' : '#1e3a8a'};">${name}</button>`).join("");

  const sBtns = shifts.map((name, i) => `
    <button type="button" onclick="window.curS=${i}; renderAdminSchedEditor();"
      style="flex:1; padding:8px 4px; border-radius:8px; font-weight:800; font-size:0.78rem; border:1.5px solid #15803d;
      background:${i === s ? '#15803d' : '#fff'}; color:${i === s ? '#fff' : '#15803d'};">${name}</button>`).join("");

  const rolesHtml = ROLES_LIST.map(r => {
    const key = `m${m}_s${s}_${r.key}`;
    const list = appState.schedule[key] || [];
    const rows = list.map((emp, idx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid #cbd5e1; background:#fff; color:#0f172a;">
        <div><strong>${idx + 1}. ${emp.name}</strong> <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:4px; font-size:0.72rem; font-weight:bold;">${emp.comp}</span></div>
        <button type="button" class="del-btn" onclick="delSchedSlot('${key}', ${idx})">🗑️ حذف</button>
      </div>`).join("");

    return `
      <div style="border:1.5px solid #64748b; border-radius:10px; overflow:hidden; margin-bottom:8px; background:#f8fafc;">
        <div style="background:#dcfce7; color:#14532d; padding:6px 10px; font-weight:800; font-size:0.8rem; display:flex; justify-content:space-between;">
          <span>👷 ${r.title}</span><span>(${list.length})</span>
        </div>
        ${rows || `<div style="padding:6px; font-size:0.74rem; color:#64748b; text-align:center;">لا يوجد موظفون</div>`}
        <div style="display:flex; gap:5px; padding:6px; background:#eff6ff;">
          <input type="text" id="inN_${key}" placeholder="اسم الموظف..." style="margin:0; flex:2; padding:5px; font-size:0.75rem;" />
          <input type="text" id="inC_${key}" placeholder="الكمبيوتر" style="margin:0; flex:1; padding:5px; font-size:0.75rem;" />
          <button type="button" class="sm-btn" style="background:#15803d; padding:0 10px;" onclick="addSchedSlot('${key}')">➕ إضافة</button>
        </div>
      </div>`;
  }).join("");

  view.innerHTML = `
    <div class="back-bar">
      <strong>📅 تعديل الجداول وحذف/إضافة الأسماء</strong>
      <button type="button" class="back-btn" onclick="window.launchAdmin()">رجوع للمسؤول ↩</button>
    </div>
    <div style="display:flex; gap:5px; margin-bottom:6px;">${mBtns}</div>
    <div style="display:flex; gap:5px; margin-bottom:10px;">${sBtns}</div>
    ${rolesHtml}
    <button type="button" class="submit-btn" style="background:#1e3a8a;" onclick="saveAndPublishSched()">💾📤 حفظ الجدول وإرساله للصفحة الرئيسية</button>
  `;
}

window.addSchedSlot = function (key) {
  const name = document.getElementById(`inN_${key}`)?.value.trim();
  const comp = document.getElementById(`inC_${key}`)?.value.trim() || "---";
  if (!name) return alert("اكتب اسم الموظف أولاً");
  if (!appState.schedule[key]) appState.schedule[key] = [];
  appState.schedule[key].push({ name, comp });
  if (!Array.isArray(appState.employees)) appState.employees = [];
  if (!appState.employees.some(e => e.name === name)) appState.employees.push({ name, comp });
  if (typeof saveToCloud === "function") saveToCloud();
  renderAdminSchedEditor();
};

window.delSchedSlot = function (key, idx) {
  if (!confirm("هل تريد حذف هذا الموظف من الجدول؟")) return;
  appState.schedule[key].splice(idx, 1);
  if (typeof saveToCloud === "function") saveToCloud();
  renderAdminSchedEditor();
};

window.saveAndPublishSched = function () {
  if (typeof saveToCloud === "function") saveToCloud();
  renderHomeScheduleFixed();
  alert("✅ تم حفظ الجدول وإرساله للصفحة الرئيسية بنجاح!");
  window.showCleanView("homeView");
};

// 5. نافذة إدارة سجل الموظفين (إضافة وحذف)
function openFullEmployeesManager() {
  const container = document.querySelector(".container");
  if (!container) return;
  let view = document.getElementById("adminEmpsView");
  if (!view) {
    view = document.createElement("div");
    view.id = "adminEmpsView";
    view.className = "sub-view";
    container.appendChild(view);
  }
  renderAdminEmpsList();
  window.showCleanView("adminEmpsView");
}

function renderAdminEmpsList() {
  const view = document.getElementById("adminEmpsView");
  if (!view) return;
  if (!Array.isArray(appState.employees)) appState.employees = [];

  const listHtml = appState.employees.map((e, i) => `
    <div style="display:flex; justify-content:space-between; align-items:center; background:#fff; color:#0f172a; padding:7px 10px; border-radius:8px; margin-bottom:5px; border:1px solid #cbd5e1;">
      <div><strong>${i + 1}. ${e.name}</strong> <span style="color:#15803d; font-size:0.75rem;">(${e.comp})</span></div>
      <button type="button" class="del-btn" onclick="delMasterEmp(${i})">🗑️ حذف</button>
    </div>`).join("");

  view.innerHTML = `
    <div class="back-bar">
      <strong>👥 إدارة سجل الموظفين (${appState.employees.length})</strong>
      <button type="button" class="back-btn" onclick="window.launchAdmin()">رجوع للمسؤول ↩</button>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:6px;">
      <input type="text" id="mstEmpName" placeholder="اسم الموظف..." style="margin:0;" />
      <input type="text" id="mstEmpComp" placeholder="رقم الكمبيوتر..." style="margin:0;" />
    </div>
    <button type="button" class="submit-btn" style="background:#15803d;" onclick="addMasterEmp()">➕ إضافة موظف للسجل</button>
    <div style="margin-top:8px;">${listHtml || "<p style='text-align:center;'>لا يوجد موظفون مسجلون</p>"}</div>
  `;
}

window.addMasterEmp = function () {
  const name = document.getElementById("mstEmpName")?.value.trim();
  const comp = document.getElementById("mstEmpComp")?.value.trim() || "---";
  if (!name) return alert("اكتب اسم الموظف أولاً");
  appState.employees.push({ name, comp });
  if (typeof saveToCloud === "function") saveToCloud();
  renderAdminEmpsList();
};

window.delMasterEmp = function (i) {
  if (!confirm("حذف الموظف نهائياً من السجل؟")) return;
  appState.employees.splice(i, 1);
  if (typeof saveToCloud === "function") saveToCloud();
  renderAdminEmpsList();
};

function openFullSettingsManager() {
  const container = document.querySelector(".container");
  if (!container) return;
  let view = document.getElementById("adminSettingsCleanView");
  if (!view) {
    view = document.createElement("div");
    view.id = "adminSettingsCleanView";
    view.className = "sub-view";
    container.appendChild(view);
  }
  view.innerHTML = `
    <div class="back-bar">
      <strong>⚙️ الإعدادات والرقم السري</strong>
      <button type="button" class="back-btn" onclick="window.launchAdmin()">رجوع للمسؤول ↩</button>
    </div>
    <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:12px; color:#0f172a;">
      <label style="font-weight:800; font-size:0.82rem;">🔐 تغيير الرقم السري للمسؤول (الحالي: ${appState.adminPin || '1234'}):</label>
      <input type="text" id="cleanNewPin" placeholder="أدخل الرقم السري الجديد..." style="margin:8px 0;" />
      <button type="button" class="submit-btn" style="background:#1e3a8a; margin:0;" onclick="saveCleanPin()">💾 حفظ الرقم السري الجديد</button>
    </div>
  `;
  window.showCleanView("adminSettingsCleanView");
}

window.saveCleanPin = function () {
  const p = document.getElementById("cleanNewPin")?.value.trim();
  if (!p || p.length < 4) return alert("أدخل 4 أرقام على الأقل");
  appState.adminPin = p;
  if (typeof saveToCloud === "function") saveToCloud();
  alert("تم تغيير الرقم السري بنجاح ✅");
  window.launchAdmin();
};

function renderHomeScheduleFixed() {
  const grid = document.getElementById("scheduleGrid");
  if (!grid || typeof appState === "undefined") return;
  if (!appState.schedule) appState.schedule = {};
  const m = window.curM || 0;
  const s = window.curS || 0;
  const machines = getMachinesArr();

  const titleEl = document.getElementById("currentMachineTitle");
  if (titleEl) titleEl.innerText = machines[m] || "";
  const timeEl = document.getElementById("shiftTimeDisplay");
  if (timeEl && appState.shiftTimes) timeEl.innerText = appState.shiftTimes[s] || "";

  grid.innerHTML = ROLES_LIST.map(r => {
    const key = `m${m}_s${s}_${r.key}`;
    const list = appState.schedule[key] || [];
    const rows = list.map((emp, idx) => `
      <div class="slot-row" style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid var(--border);">
        <strong style="font-size:0.82rem;">${idx + 1}. ${emp.name}</strong>
        <span class="comp-num">${emp.comp}</span>
      </div>`).join("");
    return `<div class="role-section" style="margin-bottom:8px; border-radius:8px; overflow:hidden; border:1px solid var(--border);">
      <div class="role-header" style="padding:6px 10px; font-weight:800; font-size:0.78rem; display:flex; justify-content:space-between;">
        <span>${r.title}</span><span>(${list.length})</span>
      </div>
      ${rows || `<div style="padding:6px 10px; font-size:0.74rem; color:var(--muted);">لا يوجد موظفون معيّنون</div>`}
    </div>`;
  }).join("");
}

document.addEventListener("click", function (e) {
  const item = e.target.closest(".circle-item, #roleBtn");
  if (!item) return;
  if (item.id === "roleBtn" || item.innerText.includes("المسؤول")) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (item.id === "roleBtn" && window.isAdmin) {
      window.isAdmin = false;
      item.innerText = "موظف 🔒";
      window.showCleanView("homeView");
    } else {
      window.launchAdmin();
    }
  }
}, true);
