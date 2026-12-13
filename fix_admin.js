window.curM = 0;
window.curS = 0;
window.activePickRole = null;
window.editingEmpIndex = null;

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

function forceShowScreen(screenId) {
  const home = document.getElementById("homeView");
  const subViews = document.querySelectorAll(".sub-view");
  const topBack = document.getElementById("globalTopBackBtn");

  if (screenId === "homeView") {
    subViews.forEach(v => { v.classList.remove("active"); v.style.display = "none"; });
    if (home) { home.classList.remove("hidden"); home.style.display = "block"; }
    if (topBack) topBack.style.display = "none";
    renderHomeScheduleClean();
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
}

async function openAdminClean() {
  if (!window.isAdmin || !adminSessionVerified) {
    const pin = prompt("أدخل الرقم السري للمسؤول:");
    if (pin === null) return;
    const ok = await checkServerAdminPin(pin.trim());
    if (!ok) {
      alert("❌ الرقم السري غير صحيح!");
      return;
    }
    window.isAdmin = true;
    isAdmin = true;
    adminSessionVerified = true;
  }

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) roleBtn.innerText = "مسؤول 🔓";
  const settingsBtn = document.getElementById("settingsBtn");
  if (settingsBtn) settingsBtn.style.display = "inline-block";

  document.querySelectorAll(".admin-only").forEach(el => { el.classList.remove("hidden"); el.style.display = "block"; });

  forceShowScreen("adminPanelView");
  injectAdminScheduleTools();
  if (typeof renderReports === "function") renderReports();
}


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
    <button class="submit-btn" style="background:#15803d; font-size:0.86rem; padding:12px; margin-bottom:0;" onclick="openSchedulesManager()">
      📅 الجداول (تعديل الدوام، الوقت، الأسماء، وإرسالها للرئيسية)
    </button>
  `;
}

function openSchedulesManager() {
  let view = document.getElementById("schedulesManagerView");
  if (!view) {
    view = document.createElement("div");
    view.id = "schedulesManagerView";
    view.className = "sub-view";
    const container = document.querySelector(".container");
    if (container) container.appendChild(view);
  }
  window.activePickRole = null;
  window.editingEmpIndex = null;
  forceShowScreen("schedulesManagerView");
  renderFullSchedulesManager();
}

function renderFullSchedulesManager() {
  const view = document.getElementById("schedulesManagerView");
  if (!view) return;

  if (typeof appState === "undefined") {
    window.appState = { schedule: {}, employees: [], shiftTimes: ["الصباح (07:00 ص - 03:00 م)", "مساء (03:00 م - 11:00 م)", "الليل (11:00 م - 07:00 ص)"] };
  }
  if (!appState.schedule) appState.schedule = {};
  if (!appState.employees) appState.employees = [];
  if (!appState.shiftTimes) appState.shiftTimes = ["الصباح (07:00 ص - 03:00 م)", "مساء (03:00 م - 11:00 م)", "الليل (11:00 م - 07:00 ص)"];

  const machines = getMachinesList();
  const roles = getRolesList();
  const m = window.curM || 0;
  const s = window.curS || 0;
  const shiftNames = ["الصباح", "مساء", "الليل"];

  const machineBtns = machines.map((name, idx) => `
    <button type="button" onclick="window.curM=${idx}; window.activePickRole=null; renderFullSchedulesManager();"
      style="flex:1; padding:8px 4px; border-radius:8px; font-weight:800; font-size:0.75rem; cursor:pointer; border:1.5px solid #1e3a8a;
      background:${idx === m ? '#1e3a8a' : '#fff'}; color:${idx === m ? '#fff' : '#1e3a8a'};">
      ${name}
    </button>`).join("");

  const shiftBtns = shiftNames.map((name, idx) => `
    <button type="button" onclick="window.curS=${idx}; window.activePickRole=null; renderFullSchedulesManager();"
      style="flex:1; padding:8px 4px; border-radius:8px; font-weight:800; font-size:0.78rem; cursor:pointer; border:1.5px solid #15803d;
      background:${idx === s ? '#15803d' : '#fff'}; color:${idx === s ? '#fff' : '#15803d'};">
      ${name}
    </button>`).join("");

  const rolesHtml = roles.map(role => {
    const key = `m${m}_s${s}_${role.key}`;
    const list = appState.schedule[key] || [];
    const isPicking = window.activePickRole === role.key;

    const empsRows = list.map((emp, idx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-bottom:1px solid #cbd5e1; background:#fff; color:#0f172a;">
        <div>
          <span style="font-weight:800; font-size:0.8rem;">${idx + 1}. ${emp.name}</span>
          <span style="background:#e0f2fe; color:#0369a1; padding:1px 6px; border-radius:4px; font-size:0.72rem; margin-right:6px; font-weight:bold;">${emp.comp}</span>
        </div>
        <button type="button" class="del-btn" onclick="deleteSchedEmp('${key}', ${idx})">حذف ✖</button>
      </div>`).join("");

    const matchingEmps = appState.employees.filter(e => e.roleKey === role.key);
    const pickerDropdownHtml = isPicking ? `
      <div style="background:#fefce8; border-top:1.5px solid #eab308; padding:8px;">
        <div style="font-size:0.74rem; font-weight:800; color:#854d0e; margin-bottom:6px;">
          👇 اختر من قائمة (${role.title}) المحفوظين بالأسفل:
        </div>
        ${matchingEmps.length ? matchingEmps.map(emp => `
          <button type="button" onclick="assignFilteredEmp('${key}', '${emp.name.replace(/'/g, "\\'")}', '${emp.comp.replace(/'/g, "\\'")}')"
            style="display:flex; justify-content:space-between; width:100%; text-align:right; background:#fff; border:1px solid #cbd5e1; border-radius:6px; padding:6px 8px; margin-bottom:4px; cursor:pointer; color:#0f172a; font-size:0.78rem;">
            <span><b>${emp.name}</b></span>
            <span style="color:#15803d; font-weight:bold;">${emp.comp} ➕</span>
          </button>`).join("") : `<div style="font-size:0.73rem; color:#b91c1c;">لا يوجد موظفون محفوظون بمسمى "${role.title}" في القائمة بالأسفل بعد.</div>`}
      </div>` : "";

    return `
      <div style="border:1.5px solid #94a3b8; border-radius:10px; overflow:hidden; margin-bottom:8px; background:#f8fafc;">
        <div onclick="window.activePickRole = (window.activePickRole === '${role.key}' ? null : '${role.key}'); renderFullSchedulesManager();"
          style="background:#dcfce7; color:#14532d; padding:8px 10px; font-weight:800; font-size:0.8rem; display:flex; justify-content:space-between; align-items:center; cursor:pointer;">
          <span>👷 ${role.title} <small style="color:#1e3a8a;">(اضغط للاختيار ▾)</small></span>
          <span style="background:#15803d; color:#fff; padding:2px 8px; border-radius:12px; font-size:0.72rem;">${list.length} ➕</span>
        </div>
        ${empsRows}
        ${pickerDropdownHtml}
      </div>`;
  }).join("");

  const savedEmpsHtml = appState.employees.map((emp, idx) => {
    const rTitle = (roles.find(r => r.key === emp.roleKey) || { title: "غير محدد" }).title;
    if (window.editingEmpIndex === idx) {
      return `
        <div style="background:#fef3c7; border:1.5px solid #f59e0b; border-radius:8px; padding:8px; margin-bottom:6px; color:#0f172a;">
          <input type="text" id="editSavedName_${idx}" value="${emp.name}" style="margin-bottom:4px; padding:5px; font-size:0.76rem;" />
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-bottom:6px;">
            <input type="text" id="editSavedComp_${idx}" value="${emp.comp}" style="margin:0; padding:5px; font-size:0.76rem;" />
            <select id="editSavedRole_${idx}" style="margin:0; padding:5px; font-size:0.76rem;">
              ${roles.map(r => `<option value="${r.key}" ${r.key === emp.roleKey ? 'selected' : ''}>${r.title}</option>`).join("")}
            </select>
          </div>
          <div style="display:flex; gap:5px;">
            <button type="button" class="sm-btn" style="background:#15803d; flex:1;" onclick="saveEditedSavedEmp(${idx})">💾 حفظ</button>
            <button type="button" class="del-btn" style="flex:1;" onclick="deleteSavedEmp(${idx})">🗑️ حذف</button>
            <button type="button" class="sm-btn" style="background:#64748b;" onclick="window.editingEmpIndex=null; renderFullSchedulesManager();">إلغاء</button>
          </div>
        </div>`;
    }
    return `
      <div onclick="window.editingEmpIndex=${idx}; renderFullSchedulesManager();"
// ربط فوري ومباشر لأيقونة المسؤول وزر (موظف 🔒) دون انتظار تحميل الصفحة
window.openAdminView = openAdminClean;
window.toggleRole = function() {
  if (window.isAdmin) {
    window.isAdmin = false;
    isAdmin = false;
    adminSessionVerified = false;
    const rb = document.getElementById("roleBtn");
    if (rb) rb.innerText = "موظف 🔒";
    const sb = document.getElementById("settingsBtn");
    if (sb) sb.style.display = "none";
    document.querySelectorAll(".admin-only").forEach(el => el.style.display = "none");
    goHomeClean();
  } else {
    openAdminClean();
  }
};

document.addEventListener("click", function(e) {
  const item = e.target.closest(".circle-item");
  if (item && item.innerText.includes("المسؤول")) {
    e.preventDefault();
    e.stopPropagation();
    openAdminClean();
  }
}, true);
