window.curM = 0;
window.curS = 0;

function forceShowScreen(screenId) {
  const home = document.getElementById("homeView");
  const subViews = document.querySelectorAll(".sub-view");

  if (screenId === "homeView") {
    subViews.forEach(v => { v.classList.remove("active"); v.style.display = "none"; });
    if (home) { home.classList.remove("hidden"); home.style.display = "block"; }
  } else {
    if (home) home.style.display = "none";
    subViews.forEach(v => {
      if (v.id === screenId) { v.classList.add("active"); v.style.display = "block"; }
      else { v.classList.remove("active"); v.style.display = "none"; }
    });
  }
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
  buildLiveScheduleGrid();
}

function goHomeClean() {
  forceShowScreen("homeView");
  buildLiveScheduleGrid();
}

// 1. التنقل الفوري بين المكائن والورديات
window.selectMachine = function(idx) {
  window.curM = idx;
  window.currentMachine = idx;
  document.querySelectorAll(".machine-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
  const title = document.getElementById("currentMachineTitle");
  if (title && typeof machineNames !== "undefined") title.innerText = machineNames[idx];
  buildLiveScheduleGrid();
};

window.selectShift = function(idx) {
  window.curS = idx;
  window.currentShift = idx;
  document.querySelectorAll(".shift-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
  const timeEl = document.getElementById("shiftTimeDisplay");
  if (timeEl && typeof appState !== "undefined" && appState.shiftTimes) {
    timeEl.innerText = appState.shiftTimes[idx] || "";
  }
  buildLiveScheduleGrid();
};

// 2. بناء جدول الدوام الكامل بخانات إدخال وتعديل الأسماء وأرقام الكمبيوتر
function buildLiveScheduleGrid() {
  const grid = document.getElementById("scheduleGrid");
  if (!grid || typeof roleHeaders === "undefined" || typeof appState === "undefined") return;

  if (!appState.schedule) appState.schedule = {};
  const m = window.curM || 0;
  const s = window.curS || 0;

  grid.innerHTML = roleHeaders.map(role => {
    const key = `m${m}_s${s}_${role.key}`;
    const list = appState.schedule[key] || [];

    const rows = list.map((emp, idx) => `
      <div class="slot-row" style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid var(--border);">
        <div>
          <strong style="font-size:0.82rem;">${idx + 1}. ${emp.name}</strong>
          <span class="comp-num" style="margin-right:6px;">${emp.comp}</span>
        </div>
        ${window.isAdmin ? `<button class="del-btn" onclick="removeEmpFromSlot('${key}', ${idx})">حذف ✖</button>` : ""}
      </div>`).join("");

    const addForm = window.isAdmin ? `
      <div style="display:flex; gap:4px; padding:6px; background:rgba(0,0,0,0.03);">
        <input type="text" id="inName_${key}" placeholder="اسم الموظف..." style="margin:0; flex:2; padding:5px; font-size:0.75rem;" />
        <input type="text" id="inComp_${key}" placeholder="رقم الكمبيوتر" style="margin:0; flex:1; padding:5px; font-size:0.75rem;" />
        <button class="sm-btn" style="background:#15803d; padding:0 10px;" onclick="addEmpToSlot('${key}')">➕ إضافة</button>
      </div>` : "";

    return `
      <div class="role-section" style="margin-bottom:8px; border-radius:8px; overflow:hidden; border:1px solid var(--border);">
        <div class="role-header" style="padding:6px 10px; font-weight:800; font-size:0.78rem; display:flex; justify-content:space-between;">
          <span>${role.title}</span>
          <span>(${list.length})</span>
        </div>
        ${rows || `<div style="padding:6px 10px; font-size:0.74rem; color:var(--muted);">لا يوجد موظفون معيّنون حالياً</div>`}
        ${addForm}
      </div>`;
  }).join("");
}

window.addEmpToSlot = function(key) {
  const nEl = document.getElementById(`inName_${key}`);
  const cEl = document.getElementById(`inComp_${key}`);
  const name = nEl ? nEl.value.trim() : "";
  const comp = cEl ? cEl.value.trim() : "---";
  if (!name) return alert("اكتب اسم الموظف أولاً");

  if (!appState.schedule[key]) appState.schedule[key] = [];
  appState.schedule[key].push({ name, comp });

  if (!appState.employees) appState.employees = [];
  if (!appState.employees.some(e => e.name === name)) {
    appState.employees.push({ name, comp });
  }

  if (typeof saveToCloud === "function") saveToCloud();
  buildLiveScheduleGrid();
};

window.removeEmpFromSlot = function(key, idx) {
  if (!confirm("هل تريد حذف هذا الموظف من الوردية؟")) return;
  appState.schedule[key].splice(idx, 1);
  if (typeof saveToCloud === "function") saveToCloud();
  buildLiveScheduleGrid();
};

function injectAdminScheduleTools() {
  const panel = document.getElementById("adminPanelView");
  if (!panel || document.getElementById("adminScheduleBox")) return;

  const box = document.createElement("div");
  box.id = "adminScheduleBox";
  box.style.cssText = "background:#eff6ff; border:1.5px solid #1e3a8a; border-radius:10px; padding:10px; margin:8px 0; color:#0f172a;";

  box.innerHTML = `
    <div style="font-weight:800; font-size:0.82rem; color:#1e3a8a; margin-bottom:8px;">⚙️ إدارة الجداول والمكائن (صلاحيات المسؤول):</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
      <button class="submit-btn" style="background:#15803d; margin:0; font-size:0.76rem;" onclick="openWeeklyScheduleEditor()">📅 جدول الدوام الأسبوعي</button>
      <button class="submit-btn" style="background:#1e3a8a; margin:0; font-size:0.76rem;" onclick="toggleMachineOptions()">🏭 خيارات وإضافة آلة</button>
    </div>
    <div id="machineOptionsPanel" style="display:none; margin-top:8px; padding-top:8px; border-top:1px dashed #93c5fd;">
      <label style="font-size:0.74rem; font-weight:700; color:#0f172a;">➕ إضافة آلة جديدة للقسم:</label>
      <div style="display:flex; gap:6px; margin-top:4px;">
        <input type="text" id="newMachineNameInput" placeholder="اكتب اسم الآلة الجديدة..." style="margin:0; flex:1;" />
        <button class="sm-btn" style="background:#15803d; padding:0 12px;" onclick="addNewMachineAction()">إضافة</button>
      </div>
      <div id="currentMachinesList" style="margin-top:8px; font-size:0.74rem;"></div>
    </div>
  `;

  const summary = document.getElementById("adminSummaryBox");
  if (summary) summary.parentNode.insertBefore(box, summary.nextSibling);
  else panel.appendChild(box);
  renderAdminMachinesList();
}

function openWeeklyScheduleEditor() {
  window.isAdmin = true;
  goHomeClean();
  setTimeout(() => {
    const mBox = document.querySelector(".machine-box");
    if (mBox) mBox.scrollIntoView({ behavior: "smooth" });
  }, 150);
}

function toggleMachineOptions() {
  const p = document.getElementById("machineOptionsPanel");
  if (!p) return;
  p.style.display = p.style.display === "none" ? "block" : "none";
  renderAdminMachinesList();
}

function renderAdminMachinesList() {
  const listEl = document.getElementById("currentMachinesList");
  if (!listEl || typeof machineNames === "undefined") return;
  listEl.innerHTML = `<strong style="color:#1e3a8a;">المكائن الحالية (${machineNames.length}):</strong>` +
    machineNames.map((m, idx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; background:#fff; padding:4px 8px; border-radius:6px; margin-top:4px; border:1px solid #cbd5e1; color:#0f172a;">
        <span>${idx + 1}. <b>${m}</b></span>
        ${idx >= 3 ? `<button class="del-btn" onclick="removeCustomMachine(${idx})">حذف</button>` : `<small style="color:#64748b;">أساسية</small>`}
      </div>`).join("");
}

function addNewMachineAction() {
  const inp = document.getElementById("newMachineNameInput");
  const name = inp ? inp.value.trim() : "";
  if (!name) return alert("اكتب اسم الآلة الجديدة أولاً");
  if (!appState.customMachines) appState.customMachines = [];
  appState.customMachines.push(name);
  machineNames.push(name);
  syncMachineTabsEverywhere();
  if (typeof saveToCloud === "function") saveToCloud();
  inp.value = "";
  renderAdminMachinesList();
  alert(`تمت إضافة "${name}" بنجاح ✅`);
}

function removeCustomMachine(idx) {
  if (!confirm("هل تريد حذف هذه الآلة الإضافية؟")) return;
  const removedName = machineNames[idx];
  machineNames.splice(idx, 1);
  if (appState.customMachines) appState.customMachines = appState.customMachines.filter(n => n !== removedName);
  syncMachineTabsEverywhere();
  if (typeof saveToCloud === "function") saveToCloud();
  renderAdminMachinesList();
}

function syncMachineTabsEverywhere() {
  if (typeof appState !== "undefined" && Array.isArray(appState.customMachines) && typeof machineNames !== "undefined") {
    appState.customMachines.forEach(cm => { if (!machineNames.includes(cm)) machineNames.push(cm); });
  }
  const tabsWrap = document.querySelector(".machine-tabs");
  if (tabsWrap && typeof machineNames !== "undefined") {
    tabsWrap.innerHTML = machineNames.map((m, i) =>
      `<button class="machine-tab ${i === (window.curM || 0) ? 'active' : ''}" onclick="selectMachine(${i})">${m}</button>`
    ).join("");
  }
}

window.openAdminView = openAdminClean;
window.goHome = goHomeClean;

window.addEventListener("load", () => {
  syncMachineTabsEverywhere();
  buildLiveScheduleGrid();
  setTimeout(buildLiveScheduleGrid, 1000);

  document.querySelectorAll(".circle-item").forEach(el => {
    if (el.innerText.includes("المسؤول")) el.onclick = openAdminClean;
  });

  document.querySelectorAll(".back-btn").forEach(btn => { btn.onclick = goHomeClean; });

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
