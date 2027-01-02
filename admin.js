window.currentEmployee = null;
let adminSessionVerified = false;

const EMPLOYEE_PERMISSION_LABELS = {
  canLogin: "تسجيل الدخول",
  canViewReports: "عرض التقارير",
  canAddReports: "إضافة التقارير",
  canDeleteReports: "حذف التقارير",
  canEditSchedules: "تعديل الجداول",
  canViewProduction: "عرض دائرة الإنتاج",
  canEditProduction: "تعديل دائرة الإنتاج",
  canManageStaff: "إدارة سجل الموظفين",
  canViewAuditLogs: "عرض سجل الحركات"
};

const DEFAULT_EMPLOYEE_PERMISSIONS = {
  canLogin: true,
  canViewReports: true,
  canAddReports: true,
  canDeleteReports: false,
  canEditSchedules: false,
  canViewProduction: true,
  canEditProduction: false,
  canManageStaff: false,
  canViewAuditLogs: false
};

function normalizeEmployeePermissions(employee) {
  if (!employee || typeof employee !== "object") return { ...DEFAULT_EMPLOYEE_PERMISSIONS };
  if (!employee.permissions || typeof employee.permissions !== "object") {
    employee.permissions = { ...DEFAULT_EMPLOYEE_PERMISSIONS };
  }
  Object.keys(DEFAULT_EMPLOYEE_PERMISSIONS).forEach((key) => {
    if (typeof employee.permissions[key] !== "boolean") {
      employee.permissions[key] = DEFAULT_EMPLOYEE_PERMISSIONS[key];
    }
  });
  return employee.permissions;
}

function canCurrentEmployee(permission) {
  if (isAdmin && adminSessionVerified) return true;
  if (!window.currentEmployee) return false;
  return normalizeEmployeePermissions(window.currentEmployee)[permission] === true;
}

async function verifyEmployeeLogin() {
  const nameInput = document.getElementById("loginUserName").value.trim();
  const pinInput = document.getElementById("loginUserPin").value.trim();
  const errEl = document.getElementById("loginErrMsg");
  if (errEl) errEl.style.display = "none";

  if (!nameInput || !pinInput) {
    if (errEl) { errEl.innerText = "❌ يرجى إدخال الاسم والرقم السري"; errEl.style.display = "block"; }
    return;
  }

  // 1. دخول المسؤول عبر السيرفر الآمن
  if (nameInput === "المسؤول" || nameInput.toLowerCase() === "admin") {
    const ok = await checkServerAdminPin(pinInput);
    if (ok) {
      isAdmin = true;
      window.isAdmin = true;
      adminSessionVerified = true;
      document.getElementById("roleBtn").innerText = "مسؤول ✅";
      document.getElementById("employeeLoginOverlay").style.display = "none";
      applyAllUI();
      return;
    }
  }

  // 2. دخول الموظف المسجل في السجل الدائم
  const emp = (appState.staffPool || []).find(s =>
    (String(s.name || "").trim() === nameInput || String(s.comp || "").trim() === nameInput) &&
    String(s.pin || "1111") === pinInput
  );
  if (emp) {
    normalizeEmployeePermissions(emp);
    if (emp.enabled === false || emp.permissions.canLogin !== true) {
      if (errEl) {
        errEl.innerText = "⛔ تم إيقاف حساب هذا الموظف. تواصل مع المسؤول.";
        errEl.style.display = "block";
      }
      return;
    }
    window.currentEmployee = emp;
    document.getElementById("employeeLoginOverlay").style.display = "none";
    if (!emp.pinChanged) {
      document.getElementById("changePinOverlay").style.display = "flex";
    }
    return;
  }

  if (errEl) {
    errEl.innerText = "❌ الاسم أو الرقم السري غير صحيح";
    errEl.style.display = "block";
  }
}

function saveNewPersonalPin() {
  const newPin = document.getElementById("newPersonalPin").value.trim();
  if (!/^\d{4,8}$/.test(newPin)) return alert("يرجى إدخال رقم سري من 4 إلى 8 أرقام");
  const empIndex = appState.staffPool.findIndex(s => s.name === window.currentEmployee.name);
  if (empIndex !== -1) {
    appState.staffPool[empIndex].pin = newPin;
    appState.staffPool[empIndex].pinChanged = true;
    window.currentEmployee = appState.staffPool[empIndex];
    recordActivityLog("permission", `غيّر الموظف (${window.currentEmployee.name}) الرقم السري الشخصي لحسابه`);
    saveToCloud();
    alert("✅ تم حفظ رقمك السري الجديد بنجاح!");
  }
  document.getElementById("changePinOverlay").style.display = "none";
}
function skipPersonalPin() { document.getElementById("changePinOverlay").style.display = "none"; }

function applyAllUI() {
  document.documentElement.style.setProperty("--primary", appState.color || "#1e3a8a");
  if (!Array.isArray(appState.productionDeptInbox)) appState.productionDeptInbox = [];
  if (typeof renderTable === "function") renderTable();
  if (typeof renderPool === "function") renderPool();
  if (typeof renderReports === "function") renderReports();
  if (typeof renderAdminReports === "function") renderAdminReports();
  if (typeof renderDecisions === "function") renderDecisions();
  if (typeof renderCustomIcons === "function") renderCustomIcons();
  if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
  if (typeof renderExitPermitsInAdmin === "function") renderExitPermitsInAdmin();
  if (typeof renderMaintenanceJobsInAdmin === "function") renderMaintenanceJobsInAdmin();
  if (typeof injectUniversalProductionSendButton === "function") injectUniversalProductionSendButton();
}

async function checkServerAdminPin(pinInput) {
  try {
    const res = await fetch(`${SB_URL}/rest/v1/rpc/verify_admin_pin`, {
      method: "POST",
      headers: { "apikey": SB_KEY, "Authorization": `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ input_pin: pinInput })
    });
    if (!res.ok) return false;
    return (await res.json()) === true;
  } catch (e) {
    console.error("تعذر التحقق الآمن من رقم المسؤول", e);
    return false;
  }
}
async function toggleRole() {
  if (!isAdmin || !adminSessionVerified) {
    const p = prompt("أدخل الرقم السري للمسؤول:");
    if (p === null) return;
    if (await checkServerAdminPin(p.trim())) {
      isAdmin = true; adminSessionVerified = true;
      document.getElementById("roleBtn").innerText = "مسؤول ✅";
      applyAllUI();
    } else alert("❌ الرقم السري غير صحيح!");
  } else {
    isAdmin = false; adminSessionVerified = false;
    document.getElementById("roleBtn").innerText = "موظف 🔒";
    goHome(); applyAllUI();
  }
}

function requireAdminGuard() {
  if (!isAdmin || !adminSessionVerified) {
    alert("⛔ غير مصرح لك بالدخول. يرجى تسجيل الدخول برقم المسؤول أولاً.");
    goHome(); return false;
  }
  return true;
}

function editShiftTime() {
  if (!requireAdminGuard()) return;
  const val = prompt("أدخل توقيت الوردية وعدد الساعات:", appState.shiftTimes[currentShift]);
  if (val && val.trim()) { appState.shiftTimes[currentShift] = val.trim(); renderTable(); saveToCloud(); }
}

function openAssign(rKey, rTitle) {
  if (!requireAdminGuard()) return;
  assignKey = `m${currentMachine}_s${currentShift}_${rKey}`;
  document.getElementById("assignTitle").innerText = `تعيين في: ${rTitle}`;
  document.getElementById("assignName").value = ""; document.getElementById("assignComp").value = "";
  document.getElementById("savedStaffSelect").innerHTML = `<option value="">-- اختر موظفاً محفوظاً --</option>` + appState.staffPool.map((s, i) => `<option value="${i}">${s.name} (${s.comp}) - ${s.role}</option>`).join("");
  openView("assignModal");
}

function fillFromPool() {
  const idx = document.getElementById("savedStaffSelect").value;
  if (idx !== "") { document.getElementById("assignName").value = appState.staffPool[idx].name; document.getElementById("assignComp").value = appState.staffPool[idx].comp; }
}

function confirmAssign() {
  if (!requireAdminGuard()) return;
  const name = document.getElementById("assignName").value.trim(), comp = document.getElementById("assignComp").value.trim();
  if (!name && !comp) return alert("أدخل الاسم أو الرقم");
  if (!appState.schedule[assignKey]) appState.schedule[assignKey] = new Array();
  appState.schedule[assignKey].push({ name: name || "بدون اسم", comp: comp || "—" });
  goHome(); renderTable(); saveToCloud();
}

function removeAssigned(key, idx) { if (requireAdminGuard()) { appState.schedule[key].splice(idx, 1); renderTable(); saveToCloud(); } }

function addToPool() {
  if (!requireAdminGuard()) return;
  const name = document.getElementById("poolName").value.trim(), comp = document.getElementById("poolComp").value.trim(), pin = document.getElementById("poolPin").value.trim() || "1111", role = document.getElementById("poolRole").value;
  if (!name) return alert("اكتب اسم الموظف أولاً");
  if (pin.length < 4) return alert("الرقم السري المؤقت يجب أن يتكون من 4 أرقام على الأقل");
  const employee = { id: `emp-${Date.now()}`, name, comp: comp || "—", pin, pinChanged: false, role, enabled: true, permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS } };
  appState.staffPool.push(employee);
  document.getElementById("poolName").value = ""; document.getElementById("poolComp").value = ""; document.getElementById("poolPin").value = "";
  recordActivityLog("add", `أضاف المسؤول الموظف (${name}) إلى سجل الموظفين`);
  renderPool(); saveToCloud();
  alert(`✅ تم حفظ الموظف (${name}) في السجل الدائم!`);
}

function renderPool() {
  const poolBox = document.getElementById("poolList");
  if (!poolBox) return;
  const totalCount = appState.staffPool.length;
  const headerHtml = `<div class="item-card" style="background:rgba(21,128,61,0.1); border-right:4px solid var(--green); font-weight:bold;">📊 إجمالي عدد الموظفين المسجلين: ${totalCount} موظف</div>`;
  poolBox.innerHTML = totalCount === 0 ? headerHtml + `<div class="item-card">لا يوجد موظفون مسجلون في السجل بعد.</div>` : headerHtml + appState.staffPool.map((s, i) => {
    normalizeEmployeePermissions(s);
    if (typeof s.enabled !== "boolean") s.enabled = true;
    const permissionControls = Object.entries(EMPLOYEE_PERMISSION_LABELS).map(([key, label]) => `
      <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; background:#fff; color:#0f172a; border:1px solid #cbd5e1; border-radius:8px; padding:7px 9px;">
        <span>${label}</span>
        <input type="checkbox" ${s.permissions[key] ? "checked" : ""} onchange="toggleEmployeePermission(${i}, '${key}', this.checked)">
      </label>
    `).join("");
    return `
      <div class="item-card" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div><strong>${i + 1}. ${s.name}</strong> <span style="color:var(--muted);">(${s.comp})</span><br><small style="color:var(--green); font-weight:bold;">🏷️ ${s.role} | 🔒 الحساب: ${s.enabled ? "مُفعّل ✅" : "موقوف ⛔"} | ${s.pinChanged ? "رمز شخصي" : "رمز مؤقت"}</small></div>
          ${isAdmin ? `
            <button type="button" class="sm-btn" style="background:${s.enabled ? "#b45309" : "#15803d"}" onclick="toggleEmployeeEnabled(${i})">${s.enabled ? "إيقاف الحساب" : "تفعيل الحساب"}</button>
            <button type="button" class="del-btn" onclick="deleteEmployeeWithAudit(${i})">حذف 🗑️</button>
          ` : ""}
        </div>
        ${isAdmin ? `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:6px; margin-top:10px;">${permissionControls}</div>` : ""}
      </div>
    `;
  }).join("");
}

async function toggleEmployeePermission(index, permission, enabled) {
  if (!requireAdminGuard()) return;
  const employee = appState.staffPool[index];
  if (!employee) return;
  normalizeEmployeePermissions(employee);
  if (!Object.prototype.hasOwnProperty.call(DEFAULT_EMPLOYEE_PERMISSIONS, permission)) return;
  employee.permissions[permission] = Boolean(enabled);
  recordActivityLog("permission", `غيّر المسؤول صلاحية (${EMPLOYEE_PERMISSION_LABELS[permission]}) للموظف (${employee.name}) إلى ${enabled ? "مفعلة" : "موقوفة"}`);
  await saveToCloud();
  renderActivityLogsInAdmin();
}

async function toggleEmployeeEnabled(index) {
  if (!requireAdminGuard()) return;
  const employee = appState.staffPool[index];
  if (!employee) return;
  employee.enabled = employee.enabled === false;
  normalizeEmployeePermissions(employee);
  employee.permissions.canLogin = employee.enabled;
  recordActivityLog("permission", `${employee.enabled ? "فعّل" : "أوقف"} المسؤول حساب الموظف (${employee.name})`);
  await saveToCloud();
  renderPool();
  renderActivityLogsInAdmin();
}

async function deleteEmployeeWithAudit(index) {
  if (!requireAdminGuard()) return;
  const employee = appState.staffPool[index];
  if (!employee) return;
  if (!confirm(`هل تريد حذف الموظف (${employee.name}) نهائياً؟`)) return;
  appState.staffPool.splice(index, 1);
  recordActivityLog("delete", `حذف المسؤول الموظف (${employee.name}) نهائياً من سجل الموظفين`);
  await saveToCloud();
  renderPool();
  renderActivityLogsInAdmin();
}

function setThemeColor(c) { if (requireAdminGuard()) { appState.color = c; applyAllUI(); saveToCloud(); } }

async function changePin() {
  if (!requireAdminGuard()) return;
  const oldPin = prompt("للتأكيد، أدخل الرقم السري الحالي للمسؤول:");
  if (!oldPin) return;
  const np = document.getElementById("newAdminPin").value.trim();
  if (np.length < 4) return alert("يرجى إدخال 4 أرقام على الأقل لزيادة الأمان");
  try {
    const res = await fetch(`${SB_URL}/rest/v1/rpc/update_admin_pin`, {
      method: "POST",
      headers: { "apikey": SB_KEY, "Authorization": `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ old_pin: oldPin.trim(), new_pin: np })
    });
    if ((await res.json()) === true) { document.getElementById("newAdminPin").value = ""; alert("✅ تم تغيير الرقم السري وتشفيره في السيرفر بنجاح!"); }
    else alert("❌ الرقم السري الحالي غير صحيح!");
  } catch (e) { alert("⚠️ تعذر الاتصال بالسيرفر لتغيير الرقم السري."); }
}

function addCustomIcon() {
  if (!requireAdminGuard()) return;
  const emoji = document.getElementById("newIconEmoji").value.trim() || "📌", title = document.getElementById("newIconTitle").value.trim(), body = document.getElementById("newIconBody").value.trim();
  if (!title) return alert("اكتب اسم الأيقونة");
  appState.customIcons.push({ emoji, title, body: body || "لا يوجد محتوى." });
  document.getElementById("newIconEmoji").value = ""; document.getElementById("newIconTitle").value = ""; document.getElementById("newIconBody").value = "";
  renderCustomIcons(); saveToCloud();
}

function renderCustomIcons() {
  document.getElementById("customIconsGrid").innerHTML = appState.customIcons.map((ic, i) => `<div class="icon-card" onclick="openCustomPage(${i})"><span class="icon-emoji">${ic.emoji}</span><div class="icon-title">${ic.title}</div></div>`).join("");
  document.getElementById("customIconsManage").innerHTML = appState.customIcons.map((ic, i) => `<div class="item-card" style="display:flex;justify-content:space-between;"><span>${ic.emoji} ${ic.title}</span>${isAdmin ? `<button class="del-btn" onclick="appState.customIcons.splice(${i},1);renderCustomIcons();saveToCloud();">حذف</button>` : ""}</div>`).join("");
}

function openCustomPage(i) { const ic = appState.customIcons[i]; document.getElementById("customPageTitle").innerText = `${ic.emoji} ${ic.title}`; document.getElementById("customPageContent").innerText = ic.body; openView("customPageView"); }

async function sendItemToProductionDept(options) {
  if (!options || typeof options !== "object") return;
  if (!Array.isArray(appState.productionDeptInbox)) appState.productionDeptInbox = [];

  const machineNamesAr = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftNamesAr = ["الصباح", "المساء", "الليل"];
  let machineIdx = Number(options.machineIdx);
  let shiftIdx = Number(options.shiftIdx);
  if (!Number.isInteger(machineIdx) || machineIdx < 0 || machineIdx > 2) machineIdx = 0;
  if (!Number.isInteger(shiftIdx) || shiftIdx < 0 || shiftIdx > 2) shiftIdx = 0;
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(String(options.dateKey || ""))
    ? String(options.dateKey)
    : window.getLocalDateKey();

  const record = {
    id: options.id || Date.now(),
    type: options.type || "production_report",
    title: options.title || "تقرير مسجل",
    machine: options.machine || machineNamesAr[machineIdx] || "",
    machineIdx,
    shift: options.shift || shiftNamesAr[shiftIdx] || "",
    shiftIdx,
    date: dateKey,
    timestamp: options.timestamp || new Date().toLocaleString("ar-SA"),
    readOnly: true,
    summary: options.summary || "",
    payload: options.payload || {}
  };

  appState.productionDeptInbox.unshift(record);
  const saved = typeof saveToCloud === "function" ? await saveToCloud() : false;
  if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
  if (typeof window.renderProductionDeptNotebook === "function") window.renderProductionDeptNotebook();
  return saved;
}

function showProductionSendResult(saved, successMessage) {
  alert(saved
    ? successMessage
    : "⚠️ لم يؤكد النظام حفظ الإرسال في السحابة. تحقق من حالة المزامنة قبل الاعتماد على ظهوره في الأجهزة الأخرى.");
}

function openProductionSendModal(prefill) {
  const existing = document.getElementById("productionSendModal");
  if (existing) existing.remove();
  const machines = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shifts = ["الصباح", "المساء", "الليل"];
  const data = prefill && typeof prefill === "object" ? prefill : {};
  const today = window.getLocalDateKey();
  const modal = document.createElement("div");
  modal.id = "productionSendModal";
  modal.style.cssText = "position:fixed;z-index:3200;inset:0;background:rgba(15,23,42,.78);overflow:auto;padding:12px;";
  modal.innerHTML = `
    <div style="width:100%;max-width:620px;margin:0 auto;background:#f8fafc;color:#0f172a;padding:16px;border-radius:12px;box-sizing:border-box;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="font-size:1rem;">📤 إرسال إلى دائرة الإنتاج - قراءة فقط</strong>
        <button type="button" onclick="this.closest('#productionSendModal').remove()" style="background:#dc2626;color:#fff;border:none;border-radius:7px;padding:7px 10px;font-weight:bold;">إغلاق</button>
      </div>
      <label style="font-weight:bold;">عنوان التقرير
        <input id="prodSendTitle" type="text" value="${String(data.title || "").replace(/["<>]/g, "")}" placeholder="مثال: تقرير الوردية اليومي">
      </label>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
        <label style="font-weight:bold;">الآلة
          <select id="prodSendMachine">${machines.map((name, i) => `<option value="${i}" ${i === Number(data.machineIdx || 0) ? "selected" : ""}>${name}</option>`).join("")}</select>
        </label>
        <label style="font-weight:bold;">الوردية
          <select id="prodSendShift">${shifts.map((name, i) => `<option value="${i}" ${i === Number(data.shiftIdx || 0) ? "selected" : ""}>${name}</option>`).join("")}</select>
        </label>
        <label style="font-weight:bold;">التاريخ
          <input id="prodSendDate" type="date" value="${String(data.dateKey || today)}">
        </label>
      </div>
      <label style="font-weight:bold;">تفاصيل التقرير
        <textarea id="prodSendContent" rows="8" placeholder="اكتب التقرير أو أضف أي تفاصيل تريد إرسالها..." style="width:100%;margin-top:5px;">${String(data.summary || "").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</textarea>
      </label>
      <button type="button" onclick="submitProductionSendModal()" style="width:100%;background:#15803d;color:#fff;border:none;border-radius:8px;padding:11px;font-weight:bold;margin-top:8px;">🔒 إرسال ومقفل للقراءة فقط</button>
    </div>
  `;
  document.body.appendChild(modal);
}

async function submitProductionSendModal() {
  const title = document.getElementById("prodSendTitle")?.value.trim();
  const content = document.getElementById("prodSendContent")?.value.trim();
  if (!title || !content) return alert("يرجى كتابة عنوان التقرير وتفاصيله.");
  const machineIdx = Number(document.getElementById("prodSendMachine")?.value || 0);
  const shiftIdx = Number(document.getElementById("prodSendShift")?.value || 0);
  const dateKey = document.getElementById("prodSendDate")?.value || window.getLocalDateKey();
  const saved = await sendItemToProductionDept({
    type: "manual_report",
    title,
    summary: content,
    machineIdx,
    shiftIdx,
    dateKey,
    payload: { content }
  });
  document.getElementById("productionSendModal")?.remove();
  showProductionSendResult(saved, "✅ تم إرسال التقرير إلى دائرة الإنتاج ومقفل للقراءة فقط.");
}

function injectUniversalProductionSendButton() {
  const nav = document.getElementById("quickTopNavBar");
  if (nav && !document.getElementById("navSendProductionChip")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "navSendProductionChip";
    btn.className = "qnav-chip";
    btn.textContent = "📤 إرسال إلى الإنتاج";
    btn.onclick = () => openProductionSendModal();
    const adminChip = Array.from(nav.children).find(el => el.textContent.includes("المسؤول"));
    adminChip ? nav.insertBefore(btn, adminChip) : nav.appendChild(btn);
  }
}

async function addReport() {
  const machine = document.getElementById("repMachine").value, done = document.getElementById("repDone").value.trim(), dropped = document.getElementById("repDropped").value.trim();
  if (!done && !dropped) return alert("اكتب تفاصيل التقرير");
  const report = { machine, done: done || "—", dropped: dropped || "—", date: new Date().toLocaleString("ar-SA") };
  appState.reports.unshift(report);
  const machineIdx = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"].indexOf(machine);
  const saved = await sendItemToProductionDept({
    type: "daily_report",
    title: `تقرير الوردية اليومي - ${machine}`,
    machineIdx: machineIdx >= 0 ? machineIdx : 0,
    shiftIdx: typeof currentShift === "number" ? currentShift : 0,
    summary: `✅ المنجز: ${done || "—"}\n⛔ المستغنى عنه: ${dropped || "—"}`,
    payload: report
  });
  document.getElementById("repDone").value = ""; document.getElementById("repDropped").value = ""; renderReports(); renderAdminReports();
  showProductionSendResult(saved, "✅ تم حفظ التقرير وإرساله إلى دائرة الإنتاج.");
}
function renderReports() { document.getElementById("reportsList").innerHTML = appState.reports.map(r => `<div class="item-card"><strong>${r.machine}</strong> (${r.date})<br>✅ المنجز: ${r.done}<br>⛔ المستغنى عنه: ${r.dropped}</div>`).join(""); }

function renderAdminReports() {
  const box = document.getElementById("adminReportsArchive");
  if (!box) return;

  const reports = Array.isArray(appState.reports) ? appState.reports : [];
  box.replaceChildren();

  const heading = document.createElement("h3");
  heading.className = "item-card";
  heading.textContent = `📝 التقارير المرسلة سابقاً (${reports.length})`;
  box.appendChild(heading);

  if (reports.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "item-card";
    emptyMessage.textContent = "لا توجد تقارير مرسلة حالياً.";
    box.appendChild(emptyMessage);
    return;
  }

  reports.forEach(report => {
    const card = document.createElement("div");
    card.className = "item-card";

    const title = document.createElement("strong");
    title.textContent = String(report.machine || "تقرير");
    card.appendChild(title);

    const date = document.createElement("small");
    date.textContent = ` (${report.date || "بدون تاريخ"})`;
    card.appendChild(date);

    const done = document.createElement("div");
    done.textContent = `✅ المنجز: ${report.done || "—"}`;
    card.appendChild(done);

    const dropped = document.createElement("div");
    dropped.textContent = `⛔ المستغنى عنه: ${report.dropped || "—"}`;
    card.appendChild(dropped);

    box.appendChild(card);
  });
}

function addDecision() {
  if (!requireAdminGuard()) return;
  const text = document.getElementById("decisionText").value.trim();
  if (!text) return alert("اكتب القرار");
  appState.decisions.unshift({ text, date: new Date().toLocaleString("ar-SA") });
  document.getElementById("decisionText").value = ""; renderDecisions(); saveToCloud();
}
function renderDecisions() { document.getElementById("decisionsList").innerHTML = appState.decisions.map(d => `<div class="item-card" style="border-right:4px solid var(--green);"><small>${d.date}</small><div style="font-weight:700;margin-top:3px;">${d.text}</div></div>`).join("") || `<div class="item-card">لا توجد قرارات حالياً.</div>`; }

syncFromCloud();

async function openAdminPanel() {
  if (!isAdmin || !adminSessionVerified) {
    const p = prompt("أدخل الرقم السري للمسؤول:");
    if (p === null) return;
    if (await checkServerAdminPin(p.trim())) {
      isAdmin = true; adminSessionVerified = true;
      document.getElementById("roleBtn").innerText = "مسؤول ✅";
      applyAllUI();
    } else { alert("❌ الرقم السري غير صحيح!"); return; }
  }
  const summaryBox = document.getElementById("adminSummaryBox");
  if (summaryBox) summaryBox.innerHTML = `<strong>ملخص القسم:</strong><br>👥 الموظفين المسجلين: ${appState.staffPool.length}<br>📝 التقارير اليومية: ${appState.reports.length}<br>📢 القرارات المنشورة: ${appState.decisions.length}`;
  renderAdminReports();
  openView("adminPanelView");
  if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
  if (typeof renderExitPermitsInAdmin === "function") renderExitPermitsInAdmin();
  if (typeof renderMaintenanceJobsInAdmin === "function") renderMaintenanceJobsInAdmin();
}

function openScheduleEditor() { if (requireAdminGuard()) { openView("scheduleEditorView"); renderAdminEditor(); } }

function selectEditorSheetColor(colorHex) {
  if (!requireAdminGuard()) return;
  const m = document.getElementById("edMachine").value;
  if (!appState.sheetColors) appState.sheetColors = { m0: "#ffffff", m1: "#ffffff", m2: "#ffffff" };
  appState.sheetColors[`m${m}`] = colorHex;
  renderAdminEditor();
}

function renderAdminEditor() {
  if (!requireAdminGuard()) return;
  const m = document.getElementById("edMachine").value, s = document.getElementById("edShift").value, box = document.getElementById("adminEditorContainer");
  if (!box) return;

  if (!appState.sheetColors) appState.sheetColors = { m0: "#ffffff", m1: "#ffffff", m2: "#ffffff" };
  const selectedBg = appState.sheetColors[`m${m}`] || "#ffffff";

  const colorPickerHtml = `
    <div class="item-card" style="background:${selectedBg}; color:#0f172a; border:2px solid #1e3a8a; transition:background 0.25s ease;">
      <label style="display:block; margin-bottom:8px; color:#0f172a;"><strong>🎨 3. اختر لون خلفية ورقة الجدول لهذه الآلة:</strong></label>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${(typeof sheetColorOptions !== "undefined" ? sheetColorOptions : [
          { name: "أبيض", bg: "#ffffff", border: "#cbd5e1" },
          { name: "أزرق فاتح", bg: "#eaf4ff", border: "#93c5fd" },
          { name: "أخضر فاتح", bg: "#eafaf1", border: "#86efac" },
          { name: "بيج فاتح", bg: "#fbf5ea", border: "#fcd34d" },
          { name: "أحمر فاتح", bg: "#fff0f1", border: "#fda4af" }
        ]).map(opt => {
          const isSelected = selectedBg.toLowerCase() === opt.bg.toLowerCase();
          return `
            <button type="button" onclick="selectEditorSheetColor('${opt.bg}')"
              style="background:${opt.bg}; color:#0f172a; border:${isSelected ? "3px solid #15803d" : "1.5px solid " + opt.border}; border-radius:10px; padding:8px 12px; font-weight:bold; font-size:0.82rem; cursor:pointer; box-shadow:${isSelected ? "0 0 0 2px rgba(21,128,61,0.25)" : "none"};">
              ${isSelected ? "✅ " : ""}${opt.name}
            </button>`;
        }).join("")}
      </div>
      <small style="display:block; margin-top:8px; color:#334155;">💡 ستظهر الورقة في الصفحة الرئيسية بنفس هذا اللون المختار ومقفلة تماماً ضد التعديل.</small>
    </div>
  `;

  const rolesEditorHtml = roleHeaders.map(r => {
    const key = `m${m}_s${s}_${r.key}`, list = appState.schedule[key] || new Array(), matchingStaff = appState.staffPool.filter(st => st.role === r.title);
    const options = `<option value="">-- اختر من (${r.title}) المسجلين (${matchingStaff.length}) --</option>` + matchingStaff.map((st, idx) => `<option value="${idx}">${st.name} (${st.comp})</option>`).join("");
    const assignedHtml = list.map((emp, idx) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px;background:rgba(0,0,0,0.06);border-radius:6px;margin-top:6px;"><span><strong>${emp.name}</strong> (${emp.comp})</span><button class="del-btn" onclick="appState.schedule['${key}'].splice(${idx},1); renderAdminEditor();">حذف</button></div>`).join("");
    return `<div class="item-card" style="background:${selectedBg}; color:#0f172a; border:1px solid #cbd5e1;"><strong>${r.title}</strong><select style="margin-top:6px;" onchange="if(this.value!==''){ const listMatch = appState.staffPool.filter(st => st.role === '${r.title}'); const st = listMatch[this.value]; if(!appState.schedule['${key}']) appState.schedule['${key}']=new Array(); appState.schedule['${key}'].push({name:st.name, comp:st.comp}); renderAdminEditor(); }">${options}</select><div style="display:flex; gap:5px; margin-top:6px;"><input type="text" id="quickName_${r.key}" placeholder="أو اكتب اسماً جديداً..." style="margin:0; flex:2;" /><input type="text" id="quickComp_${r.key}" placeholder="الكمبيوتر" style="margin:0; flex:1;" /><button class="sm-btn" style="background:var(--green); white-space:nowrap;" onclick="quickAddStaffToRole('${key}', '${r.key}', '${r.title}')">+ إضافة</button></div>${assignedHtml}</div>`;
  }).join("");

  box.innerHTML = colorPickerHtml + rolesEditorHtml;
}

function quickAddStaffToRole(key, rKey, rTitle) {
  if (!requireAdminGuard()) return;
  const name = document.getElementById(`quickName_${rKey}`).value.trim(), comp = document.getElementById(`quickComp_${rKey}`).value.trim() || "—";
  if (!name) return alert("اكتب اسم الموظف أولاً");
  if (!appState.schedule[key]) appState.schedule[key] = new Array();
  appState.schedule[key].push({ name, comp });
  if (!appState.staffPool.some(s => s.name === name && s.role === rTitle)) {
    appState.staffPool.push({
      id: `emp-${Date.now()}`,
      name,
      comp,
      role: rTitle,
      pin: "1111",
      pinChanged: false,
      enabled: true,
      permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS }
    });
  }
  recordActivityLog("add", `أضاف المسؤول الموظف (${name}) إلى جدول الوردية (${rTitle})`);
  renderAdminEditor();
  saveToCloud();
}

async function publishScheduleToHome() {
  if (!requireAdminGuard()) return;
  currentMachine = parseInt(document.getElementById("edMachine").value);
  currentShift = parseInt(document.getElementById("edShift").value);
  if (!appState.sheetColors) appState.sheetColors = { m0: "#ffffff", m1: "#ffffff", m2: "#ffffff" };
  renderTable();
  await saveToCloud();
  alert("✅ تم اعتماد الجدول باللون المختار وإرساله مقفلاً للصفحة الرئيسية للجميع!");
  goHome();
}

// === نظام سجل حركات الموظفين (تسجيل الدخول، الإضافة، والحذف) ===
function getCurrentActorName() {
  if (window.currentEmployee && window.currentEmployee.name) {
    return String(window.currentEmployee.name).trim();
  }
  const saved = sessionStorage.getItem("currentActorName") || localStorage.getItem("loggedInEmployeeName");
  if (saved && saved.trim()) return saved.trim();
  if (isAdmin && adminSessionVerified) return "المسؤول";
  return "موظف غير محدد";
}

function setCurrentActorName(name) {
  if (!name) return;
  sessionStorage.setItem("currentActorName", name);
  localStorage.setItem("loggedInEmployeeName", name);
}

function recordActivityLog(actionType, detailsText) {
  if (typeof appState === "undefined") return;
  if (!Array.isArray(appState.activityLogs)) appState.activityLogs = [];

  const actor = getCurrentActorName();
  const nowStr = new Date().toLocaleString("ar-SA", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit"
  });

  appState.activityLogs.unshift({
    id: Date.now(),
    type: actionType, // "login" | "add" | "delete"
    actor: actor,
    details: detailsText,
    time: nowStr
  });

  // الاحتفاظ بآخر 200 حركة حتى لا يثقل الملف السحابي
  if (appState.activityLogs.length > 200) {
    appState.activityLogs.length = 200;
  }
}

// 1. ربط تسجيل الدخول بتوثيق اسم الموظف ووقت دخوله عند المسؤول
const _baseVerifyEmployeeLogin = verifyEmployeeLogin;
verifyEmployeeLogin = async function () {
  const prevEmp = window.currentEmployee;
  const prevAdmin = adminSessionVerified;
  await _baseVerifyEmployeeLogin.apply(this, arguments);

  if (!prevAdmin && adminSessionVerified) {
    setCurrentActorName("المسؤول");
    recordActivityLog("login", "دخل المسؤول إلى النظام");
    if (typeof saveToCloud === "function") await saveToCloud();
  } else if (window.currentEmployee && window.currentEmployee !== prevEmp) {
    const empName = `${window.currentEmployee.name} (${window.currentEmployee.comp || "—"})`;
    setCurrentActorName(window.currentEmployee.name);
    recordActivityLog("login", `دخل الموظف ${empName} إلى النظام`);
    if (typeof saveToCloud === "function") await saveToCloud();
  }
};

// 2. ربط إضافة التقرير باسم الموظف المسجل دخوله
const _baseAddReport = addReport;
addReport = function () {
  const machine = document.getElementById("repMachine")?.value || "تقرير";
  const done = document.getElementById("repDone")?.value?.trim() || "";
  const dropped = document.getElementById("repDropped")?.value?.trim() || "";
  if (!isAdmin && !canCurrentEmployee("canAddReports")) {
    alert("⛔ ليس لديك صلاحية لإضافة التقارير.");
    return;
  }
  if (!done && !dropped) return _baseAddReport.apply(this, arguments);

  const actor = getCurrentActorName();
  appState.reports.unshift({
    machine: `${machine} — ✍️ بواسطة: ${actor}`,
    done: done || "—",
    dropped: dropped || "—",
    by: actor,
    date: new Date().toLocaleString("ar-SA")
  });
  document.getElementById("repDone").value = "";
  document.getElementById("repDropped").value = "";

  recordActivityLog("add", `أضاف (${actor}) تقريراً جديداً على (${machine})`);
  renderReports();
  renderAdminReports();
  saveToCloud();
};

// 3. دالة حذف التقرير مع تسجيل اسم الشخص الذي حذفه وتوقيت الحذف
async function deleteReportWithAudit(idx) {
  if (!Array.isArray(appState.reports) || !appState.reports[idx]) return;
  if (!isAdmin && !canCurrentEmployee("canDeleteReports")) {
    alert("⛔ ليس لديك صلاحية لحذف التقارير.");
    return;
  }
  const target = appState.reports[idx];
  const actor = getCurrentActorName();

  if (!confirm(`هل أنت متأكد من حذف هذا التقرير؟\nسيتم تسجيل عملية الحذف باسمك (${actor}) لدى المسؤول.`)) {
    return;
  }

  appState.reports.splice(idx, 1);
  recordActivityLog("delete", `قام (${actor}) بحذف تقرير: ${target.machine || "تقرير"} (${target.date || ""})`);
  renderReports();
  renderAdminReports();
  if (typeof renderActivityLogsInAdmin === "function") renderActivityLogsInAdmin();
  await saveToCloud();
  alert(`🗑️ تم حذف التقرير وتوثيق العملية باسم (${actor}) عند المسؤول.`);
}

// 4. تحديث عرض التقارير لإظهار زر الحذف الموثق بالاسم
renderReports = function () {
  const listEl = document.getElementById("reportsList");
  if (!listEl) return;
  listEl.innerHTML = (appState.reports || []).map((r, idx) => `
    <div class="item-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong>${r.machine}</strong>
        <button type="button" class="del-btn" onclick="deleteReportWithAudit(${idx})">حذف 🗑️</button>
      </div>
      <small style="color:var(--muted);">${r.date || ""}</small>
      <div style="margin-top:4px;">✅ المنجز: ${r.done}</div>
      <div>⛔ المستغنى عنه: ${r.dropped}</div>
    </div>
  `).join("");
};

const _baseRenderAdminReports = renderAdminReports;
renderAdminReports = function () {
  _baseRenderAdminReports.apply(this, arguments);
  const box = document.getElementById("adminReportsArchive");
  if (!box || !Array.isArray(appState.reports)) return;
  const cards = box.querySelectorAll(".item-card");
  // أول عنصر هو العنوان، والبقية هي بطاقات التقارير
  appState.reports.forEach((r, idx) => {
    const cardEl = cards[idx + 1];
    if (cardEl && !cardEl.querySelector(".del-btn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "del-btn";
      btn.style.marginTop = "6px";
      btn.textContent = "حذف التقرير (مع توثيق اسم الحاذف) 🗑️";
      btn.onclick = () => deleteReportWithAudit(idx);
      cardEl.appendChild(btn);
    }
  });
};

// 5. عرض سجل حركات الموظفين (الدخول، الإضافة، والحذف) داخل لوحة المسؤول
function renderActivityLogsInAdmin() {
  const summaryBox = document.getElementById("adminSummaryBox");
  if (!summaryBox) return;

  let logBox = document.getElementById("adminActivityLogsBox");
  if (!logBox) {
    logBox = document.createElement("div");
    logBox.id = "adminActivityLogsBox";
    logBox.style.marginBottom = "12px";
    summaryBox.parentNode.insertBefore(logBox, summaryBox.nextSibling);
  }

  const logs = Array.isArray(appState.activityLogs) ? appState.activityLogs : [];
  if (logs.length === 0) {
    logBox.innerHTML = `<div class="item-card" style="border-right:4px solid #64748b;">📜 <strong>سجل حركات الموظفين:</strong> لا توجد حركات مسجلة بعد.</div>`;
    return;
  }

  const badgeMap = {
    login: { icon: "🔓", color: "#0284c7", bg: "#f0f9ff" },
    add: { icon: "📤", color: "#15803d", bg: "#f0fdf4" },
    delete: { icon: "🗑️", color: "#dc2626", bg: "#fef2f2" },
    permission: { icon: "🛡️", color: "#7c3aed", bg: "#faf5ff" }
  };

  logBox.innerHTML = `
    <div class="item-card" style="border-right:4px solid #1e3a8a;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <strong style="color:#1e3a8a;">📜 سجل دخول وحركات الموظفين (${logs.length}):</strong>
        <button type="button" class="del-btn" onclick="if(confirm('هل تريد مسح سجل الحركات؟')){ appState.activityLogs=[]; renderActivityLogsInAdmin(); saveToCloud(); }">مسح السجل</button>
      </div>
      <div style="max-height:240px; overflow-y:auto; display:flex; flex-direction:column; gap:5px;">
        ${logs.slice(0, 50).map(item => {
          const st = badgeMap[item.type] || badgeMap.login;
          return `
            <div style="background:${st.bg}; color:#0f172a; border-right:3px solid ${st.color}; padding:6px 8px; border-radius:6px; font-size:0.76rem;">
              <div><strong>${st.icon} ${item.details}</strong></div>
              <small style="color:#475569;">⏰ ${item.time}</small>
            </div>`;
        }).join("")}
      </div>
    </div>
  `;
}

const _baseOpenAdminPanel = openAdminPanel;
openAdminPanel = async function () {
  await _baseOpenAdminPanel.apply(this, arguments);
  renderActivityLogsInAdmin();
};

const _baseOpenViewForPermissions = openView;
openView = function (id) {
  if (isAdmin && adminSessionVerified) {
    return _baseOpenViewForPermissions(id);
  }

  const viewPermissions = {
    reportView: "canViewReports",
    shiftReportView: "canViewProduction",
    scheduleEditorView: "canEditSchedules",
    staffPoolView: "canManageStaff"
  };
  const requiredPermission = viewPermissions[id];
  if (requiredPermission && !canCurrentEmployee(requiredPermission)) {
    alert("⛔ ليس لديك صلاحية لدخول هذه الشاشة.");
    goHome();
    return;
  }
  return _baseOpenViewForPermissions(id);
};


