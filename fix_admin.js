window.curM = 0;
window.curS = 0;

const defaultRoles = [
  { key: "op1", title: "مشغل آلة أول" },
  { key: "asst", title: "مساعد فني" },
  { key: "daily", title: "عامل يومي" },
  { key: "sticker", title: "عامل ستيكر" }
];

const defaultMachines = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

function getRolesList() {
  return (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders)) ? roleHeaders : defaultRoles;
}

function getMachinesList() {
  if (typeof machineNames !== "undefined" && Array.isArray(machineNames)) return machineNames;
  return defaultMachines;
}

// 1. التحكم في التنقل وإظهار زر رجوع في الأعلى دائماً
function forceShowScreen(screenId) {
  const home = document.getElementById("homeView");
  const subViews = document.querySelectorAll(".sub-view");
  const topBack = document.getElementById("globalTopBackBtn");

  if (screenId === "homeView") {
    subViews.forEach(v => { v.classList.remove("active"); v.style.display = "none"; });
    if (home) { home.classList.remove("hidden"); home.style.display = "block"; }
    if (topBack) topBack.style.display = "none";
  } else {
    if (home) home.style.display = "none";
    subViews.forEach(v => {
      if (v.id === screenId) { v.classList.add("active"); v.style.display = "block"; }
      else { v.classList.remove("active"); v.style.display = "none"; }
    });
    if (topBack) topBack.style.display = "inline-block";
  }
}

window.openView = function(id) {
  forceShowScreen(id);
  if (id === "adminPanelView") injectAdminScheduleTools();
  if (id === "schedulesManagerView") renderFullSchedulesManager();
};

function goHomeClean() {
  forceShowScreen("homeView");
  buildLiveScheduleGrid();
}

function openAdminClean() {
  const correctPin = (typeof appState !== "undefined" && appState.adminPin) ? appState.adminPin : "1234";
  if (!window.isAdmin) {
    const pin = prompt("أدخل الرقم السري للمسؤول:");
    if (pin !== correctPin) {
      if (pin !== null) alert("الرقم السري غير صحيح ❌");
      return;
    }
    window.isAdmin = true;
  }

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) roleBtn.innerText = "مسؤول 🔓";
  const settingsBtn = document.getElementById("settingsBtn");
  if (settingsBtn) settingsBtn.style.display = "inline-block";

  document.querySelectorAll(".admin-only").forEach(el => { el.classList.remove("hidden"); el.style.display = "block"; });

  forceShowScreen("adminPanelView");
  injectAdminScheduleTools();
}

// 2. حقن أيقونة "الجداول" داخل لوحة المسؤول
function injectAdminScheduleTools() {
  const panel = document.getElementById("adminPanelView");
  if (!panel) return;
  let box = document.getElementById("adminScheduleBox");
  if (!box) {
    box = document.createElement("div");
    box.id = "adminScheduleBox";
    box.style.cssText = "background:linear-gradient(135deg, #eff6ff, #dcfce7); border:2px solid #15803d; border-radius:12px; padding:12px; margin:10px 0; color:#0f172a;";
    const summary = document.getElementById("adminSummaryBox");
    if (summary) summary.parentNode.insertBefore(box, summary.nextSibling);
    else panel.appendChild(box);
  }

  box.innerHTML = `
    <div style="font-weight:800; font-size:0.85rem; color:#1e3a8a; margin-bottom:8px;">⚙️ إدارة الجداول والمكائن والدوامات:</div>
    <button class="submit-btn" style="background:#15803d; font-size:0.88rem; padding:12px; margin-bottom:6px;" onclick="openSchedulesManager()">
      📅 الجداول (تعديل الدوام، الوقت، الأسماء، وإضافة آلة)
    </button>
  `;
}

// 3. بناء شاشة "الجداول" الكاملة داخل المسؤول (الآلات + الورديات + تعديل الوقت + إضافة وحذف الموظفين)
function openSchedulesManager() {
  let view = document.getElementById("schedulesManagerView");
  if (!view) {
    view = document.createElement("div");
    view.id = "schedulesManagerView";
    view.className = "sub-view";
    const container = document.querySelector(".container");
    if (container) container.appendChild(view);
  }
  forceShowScreen("schedulesManagerView");
  renderFullSchedulesManager();
}

function renderFullSchedulesManager() {
  const view = document.getElementById("schedulesManagerView");
  if (!view) return;

  if (typeof appState === "undefined") window.appState = { schedule: {}, shiftTimes: ["الصباح (07:00 ص - 03:00 م)", "مساء (03:00 م - 11:00 م)", "الليل (11:00 م - 07:00 ص)"] };
  if (!appState.schedule) appState.schedule = {};
  if (!appState.shiftTimes) appState.shiftTimes = ["الصباح (07:00 ص - 03:00 م)", "مساء (03:00 م - 11:00 م)", "الليل (11:00 م - 07:00 ص)"];

  const machines = getMachinesList();
  const roles = getRolesList();
  const m = window.curM || 0;
  const s = window.curS || 0;
  const shiftNames = ["الصباح", "مساء", "الليل"];

  const machineBtns = machines.map((name, idx) => `
    <button onclick="window.curM=${idx}; renderFullSchedulesManager(); buildLiveScheduleGrid();"
      style="flex:1; padding:8px 4px; border-radius:8px; font-weight:800; font-size:0.76rem; cursor:pointer; border:1.5px solid #1e3a8a;
      background:${idx === m ? '#1e3a8a' : '#fff'}; color:${idx === m ? '#fff' : '#1e3a8a'};">
      ${name}
    </button>`).join("");

  const shiftBtns = shiftNames.map((name, idx) => `
    <button onclick="window.curS=${idx}; renderFullSchedulesManager(); buildLiveScheduleGrid();"
      style="flex:1; padding:8px 4px; border-radius:8px; font-weight:800; font-size:0.78rem; cursor:pointer; border:1.5px solid #15803d;
      background:${idx === s ? '#15803d' : '#fff'}; color:${idx === s ? '#fff' : '#15803d'};">
      ${name}
    </button>`).join("");

  const rolesHtml = roles.map(role => {
    const key = `m${m}_s${s}_${role.key}`;
    const list = appState.schedule[key] || [];

    const empsRows = list.map((emp, idx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid #cbd5e1; background:#fff; color:#0f172a;">
        <div>
          <span style="font-weight:800; font-size:0.8rem;">${idx + 1}. ${emp.name}</span>
          <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:4px; font-size:0.72rem; margin-right:6px; font-weight:bold;">${emp.comp}</span>
        </div>
        <button class="del-btn" onclick="deleteSchedEmp('${key}', ${idx})">🗑️ حذف</button>
      </div>`).join("");

    return `
      <div style="border:1.5px solid #94a3b8; border-radius:10px; overflow:hidden; margin-bottom:10px; background:#f8fafc;">
        <div style="background:#dcfce7; color:#14532d; padding:6px 10px; font-weight:800; font-size:0.8rem; display:flex; justify-content:space-between;">
          <span>👷 ${role.title}</span>
          <span>العدد: ${list.length}</span>
        </div>
        ${empsRows || `<div style="padding:8px; font-size:0.74rem; color:#64748b; text-align:center;">لا يوجد موظفون في هذا القسم</div>`}
        <div style="display:flex; gap:5px; padding:7px; background:#eff6ff; border-top:1px solid #bfdbfe;">
          <input type="text" id="mgrName_${key}" placeholder="اسم الموظف..." style="margin:0; flex:2; padding:6px; font-size:0.76rem;" />
          <input type="text" id="mgrComp_${key}" placeholder="رقم الكمبيوتر" style="margin:0; flex:1; padding:6px; font-size:0.76rem;" />
          <button class="sm-btn" style="background:#15803d; padding:0 12px; font-weight:bold;" onclick="addSchedEmp('${key}')">➕ إضافة</button>
        </div>
      </div>`;
  }).join("");

  view.innerHTML = `
    <div class="back-bar">
      <strong>📅 إدارة الجداول والدوامات</strong>
      <button class="back-btn" onclick="openAdminClean()">رجوع للمسؤول ↩</button>
    </div>

    <!-- إضافة آلة جديدة -->
    <div style="background:#eff6ff; border:1px solid #93c5fd; border-radius:10px; padding:8px; margin-bottom:8px;">
      <div style="font-size:0.75rem; font-weight:800; color:#1e3a8a; margin-bottom:4px;">🏭 اختيار الآلة أو إضافة آلة جديدة:</div>
      <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:6px;">${machineBtns}</div>
      <div style="display:flex; gap:5px;">
        <input type="text" id="mgrNewMachine" placeholder="اكتب اسم آلة جديدة لإضافتها..." style="margin:0; flex:1; padding:5px; font-size:0.75rem;" />
        <button class="sm-btn" style="background:#1e3a8a; padding:0 10px;" onclick="addMachineFromMgr()">➕ آلة</button>
      </div>
    </div>

    <!-- اختيار الوردية وتعديل وقتها -->
    <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:8px; margin-bottom:10px;">
      <div style="font-size:0.75rem; font-weight:800; color:#15803d; margin-bottom:4px;">⏰ اختيار الوردية وتعديل وقت الدوام:</div>
      <div style="display:flex; gap:5px; margin-bottom:6px;">${shiftBtns}</div>
      <div style="display:flex; gap:5px;">
        <input type="text" id="mgrShiftTimeInput" value="${appState.shiftTimes[s] || ''}" style="margin:0; flex:1; padding:5px; font-size:0.75rem;" />
        <button class="sm-btn" style="background:#15803d; padding:0 10px;" onclick="saveShiftTimeFromMgr(${s})">💾 حفظ الوقت</button>
      </div>
    </div>

    <!-- أقسام الموظفين -->
    <div style="font-weight:800; font-size:0.8rem; color:#1e3a8a; margin-bottom:6px;">👥 طاقم (${machines[m]}) — وردية (${shiftNames[s]}):</div>
    ${rolesHtml}
  `;
}

window.addSchedEmp = function(key) {
  const nameEl = document.getElementById(`mgrName_${key}`);
  const compEl = document.getElementById(`mgrComp_${key}`);
  const name = nameEl ? nameEl.value.trim() : "";
  const comp = compEl ? compEl.value.trim() : "---";
  if (!name) return alert("اكتب اسم الموظف أولاً");

  if (!appState.schedule[key]) appState.schedule[key] = [];
  appState.schedule[key].push({ name, comp });

  if (!appState.employees) appState.employees = [];
  if (!appState.employees.some(e => e.name === name)) appState.employees.push({ name, comp });

  if (typeof saveToCloud === "function") saveToCloud();
  renderFullSchedulesManager();
  buildLiveScheduleGrid();
};

window.deleteSchedEmp = function(key, idx) {
  if (!confirm("هل تريد حذف هذا الموظف؟")) return;
  appState.schedule[key].splice(idx, 1);
  if (typeof saveToCloud === "function") saveToCloud();
  renderFullSchedulesManager();
  buildLiveScheduleGrid();
};

window.saveShiftTimeFromMgr = function(sIdx) {
  const val = document.getElementById("mgrShiftTimeInput").value.trim();
  if (!val) return;
  appState.shiftTimes[sIdx] = val;
  if (typeof saveToCloud === "function") saveToCloud();
  buildLiveScheduleGrid();
  alert("تم حفظ وقت الوردية بنجاح ✅");
};

window.addMachineFromMgr = function() {
  const inp = document.getElementById("mgrNewMachine");
  const name = inp ? inp.value.trim() : "";
  if (!name) return alert("اكتب اسم الآلة أولاً");
  if (!appState.customMachines) appState.customMachines = [];
  appState.customMachines.push(name);
  getMachinesList().push(name);
  if (typeof saveToCloud === "function") saveToCloud();
  renderFullSchedulesManager();
  buildLiveScheduleGrid();
  alert(`تمت إضافة "${name}" بنجاح ✅`);
};

window.selectMachine = function(idx) {
  window.curM = idx;
  buildLiveScheduleGrid();
};

window.selectShift = function(idx) {
  window.curS = idx;
  buildLiveScheduleGrid();
};

function buildLiveScheduleGrid() {
  const grid = document.getElementById("scheduleGrid");
  if (!grid || typeof appState === "undefined") return;
  if (!appState.schedule) appState.schedule = {};

  const machines = getMachinesList();
  const roles = getRolesList();
  const m = window.curM || 0;
  const s = window.curS || 0;

  const tabsWrap = document.querySelector(".machine-tabs");
  if (tabsWrap) {
    tabsWrap.innerHTML = machines.map((name, i) =>
      `<button class="machine-tab ${i === m ? 'active' : ''}" onclick="selectMachine(${i})">${name}</button>`
    ).join("");
  }

  const titleEl = document.getElementById("currentMachineTitle");
  if (titleEl) titleEl.innerText = machines[m] || "";

  document.querySelectorAll(".shift-tab").forEach((b, i) => b.classList.toggle("active", i === s));
  const timeEl = document.getElementById("shiftTimeDisplay");
  if (timeEl && appState.shiftTimes) timeEl.innerText = appState.shiftTimes[s] || "";

  grid.innerHTML = roles.map(role => {
    const key = `m${m}_s${s}_${role.key}`;
    const list = appState.schedule[key] || [];
    const rows = list.map((emp, idx) => `
      <div class="slot-row" style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid var(--border);">
        <strong style="font-size:0.82rem;">${idx + 1}. ${emp.name}</strong>
        <span class="comp-num">${emp.comp}</span>
      </div>`).join("");

    return `
      <div class="role-section" style="margin-bottom:8px; border-radius:8px; overflow:hidden; border:1px solid var(--border);">
        <div class="role-header" style="padding:6px 10px; font-weight:800; font-size:0.78rem; display:flex; justify-content:space-between;">
          <span>${role.title}</span>
          <span>(${list.length})</span>
        </div>
        ${rows || `<div style="padding:6px 10px; font-size:0.74rem; color:var(--muted);">لا يوجد موظفون معيّنون</div>`}
      </div>`;
  }).join("");
}

window.openAdminView = openAdminClean;
window.goHome = goHomeClean;

window.addEventListener("load", () => {
  const headerActions = document.querySelector(".header-actions");
  if (headerActions && !document.getElementById("globalTopBackBtn")) {
    const backBtn = document.createElement("button");
    backBtn.id = "globalTopBackBtn";
    backBtn.className = "role-badge";
    backBtn.style.cssText = "background:#dc2626; display:none; margin-left:4px;";
    backBtn.innerText = "رجوع ↩";
    backBtn.onclick = goHomeClean;
    headerActions.prepend(backBtn);
  }

  if (typeof appState !== "undefined" && Array.isArray(appState.customMachines)) {
    appState.customMachines.forEach(cm => { if (!getMachinesList().includes(cm)) getMachinesList().push(cm); });
  }

  buildLiveScheduleGrid();
  setTimeout(buildLiveScheduleGrid, 1200);

  document.querySelectorAll(".circle-item").forEach(el => {
    if (el.innerText.includes("المسؤول")) el.onclick = openAdminClean;
  });

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) {
    roleBtn.onclick = () => {
      if (window.isAdmin) {
        window.isAdmin = false;
        roleBtn.innerText = "موظف 🔒";
        const settingsBtn = document.getElementById("settingsBtn");
        if (settingsBtn) settingsBtn.style.display = "none";
        document.querySelectorAll(".admin-only").forEach(el => el.style.display = "none");
        goHomeClean();
      } else {
        openAdminClean();
      }
    };
  }
});
function forceBindHomeSchedule() {
  const mBox = document.querySelector(".machine-box");
  if (!mBox) return;

  const machines = getMachinesList();
  const m = window.curM || 0;
  const s = window.curS || 0;
  const shifts = ["الصباح", "مساء", "الليل"];

  let tabsWrap = mBox.querySelector(".machine-tabs");
  if (tabsWrap) {
    tabsWrap.innerHTML = machines.map((name, i) => `
      <button type="button" class="machine-tab ${i === m ? 'active' : ''}"
        onclick="window.curM=${i}; forceBindHomeSchedule();">
        ${name}
      </button>`).join("");
  }

  let shiftWrap = mBox.querySelector(".shift-tabs");
  if (shiftWrap) {
    shiftWrap.innerHTML = shifts.map((label, i) => `
      <button type="button" class="shift-tab ${i === s ? 'active' : ''}"
        onclick="window.curS=${i}; forceBindHomeSchedule();">
        ${label}
      </button>`).join("");
  }

  const titleEl = document.getElementById("currentMachineTitle");
  if (titleEl) titleEl.innerText = machines[m] || "";

  const timeEl = document.getElementById("shiftTimeDisplay");
  if (timeEl && typeof appState !== "undefined" && appState.shiftTimes) {
    timeEl.innerText = appState.shiftTimes[s] || "";
  }

  buildLiveScheduleGrid();
}

window.selectMachine = function(i) { window.curM = i; forceBindHomeSchedule(); };
window.selectShift = function(i) { window.curS = i; forceBindHomeSchedule(); };
window.renderSchedule = forceBindHomeSchedule;

setTimeout(forceBindHomeSchedule, 500);
setTimeout(forceBindHomeSchedule, 1800);
