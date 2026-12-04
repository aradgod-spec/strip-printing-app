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

  if (typeof openView === "function") {
    openView("adminPanelView");
  }
  injectAdminScheduleTools();
  if (typeof applyAllUI === "function") applyAllUI();
}

function goHomeClean() {
  if (typeof openView === "function") {
    openView("homeView");
  }
  if (typeof applyAllUI === "function") applyAllUI();
}

// حقن أيقونة "جدول الدوام الأسبوعي" وخيارات "إضافة آلة جديدة" داخل لوحة المسؤول
function injectAdminScheduleTools() {
  const panel = document.getElementById("adminPanelView");
  if (!panel || document.getElementById("adminScheduleBox")) return;

  const box = document.createElement("div");
  box.id = "adminScheduleBox";
  box.style.cssText = "background:#eff6ff; border:1.5px solid #1e3a8a; border-radius:10px; padding:10px; margin:8px 0;";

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
  if (summary) {
    summary.parentNode.insertBefore(box, summary.nextSibling);
  } else {
    panel.appendChild(box);
  }
  renderAdminMachinesList();
}

// فتح جدول الدوام الأسبوعي في وضع التعديل المباشر للمسؤول
function openWeeklyScheduleEditor() {
  window.isAdmin = true;
  goHomeClean();
  setTimeout(() => {
    const mBox = document.querySelector(".machine-box");
    if (mBox) {
      mBox.scrollIntoView({ behavior: "smooth" });
      mBox.style.boxShadow = "0 0 0 3px #15803d";
      setTimeout(() => { mBox.style.boxShadow = ""; }, 2000);
    }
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
  listEl.innerHTML = `<strong style="color:#1e3a8a;">المكائن الحالية في القسم (${machineNames.length}):</strong>` +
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
  alert(`تمت إضافة "${name}" بنجاح وتحديث الجداول والتقارير ✅`);
}

function removeCustomMachine(idx) {
  if (!confirm("هل تريد حذف هذه الآلة الإضافية؟")) return;
  const removedName = machineNames[idx];
  machineNames.splice(idx, 1);
  if (appState.customMachines) {
    appState.customMachines = appState.customMachines.filter(n => n !== removedName);
  }
  syncMachineTabsEverywhere();
  if (typeof saveToCloud === "function") saveToCloud();
  renderAdminMachinesList();
}

// مزامنة أسماء المكائن الإضافية في أزرار الجدول الرئيسي وفي قائمة تقرير الإنتاج
function syncMachineTabsEverywhere() {
  if (appState && Array.isArray(appState.customMachines)) {
    appState.customMachines.forEach(cm => {
      if (!machineNames.includes(cm)) machineNames.push(cm);
    });
  }

  const tabsWrap = document.querySelector(".machine-tabs");
  if (tabsWrap && typeof machineNames !== "undefined") {
    tabsWrap.innerHTML = machineNames.map((m, i) =>
      `<button class="machine-tab ${i === currentMachine ? 'active' : ''}" onclick="selectMachine(${i})">${m}</button>`
    ).join("");
  }

  const prMach = document.getElementById("prMach");
  if (prMach && typeof machineNames !== "undefined") {
    const curVal = prMach.value;
    prMach.innerHTML = machineNames.map((m, i) => `<option value="${i}">${m}</option>`).join("");
    if (curVal < machineNames.length) prMach.value = curVal;
  }
}

setInterval(syncMachineTabsEverywhere, 1500);
window.openAdminView = openAdminClean;

window.addEventListener("load", () => {
  syncMachineTabsEverywhere();
  document.querySelectorAll(".circle-item").forEach(el => {
    if (el.innerText.includes("المسؤول")) {
      el.onclick = openAdminClean;
    }
  });

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) {
    roleBtn.onclick = () => {
      if (window.isAdmin) {
        window.isAdmin = false;
        roleBtn.innerText = "موظف 🔒";
        const settingsBtn = document.getElementById("settingsBtn");
        if (settingsBtn) settingsBtn.style.display = "none";
        if (typeof applyAllUI === "function") applyAllUI();
        goHomeClean();
      } else {
        openAdminClean();
      }
    };
  }
});
