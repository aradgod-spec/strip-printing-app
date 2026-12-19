window.currentEmployee = null;
let adminSessionVerified = false;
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
  const emp = (appState.staffPool || []).find(s => s.name.trim() === nameInput && String(s.pin || "1111") === pinInput);
  if (emp) {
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
  if (newPin.length < 3) return alert("يرجى إدخال 3 أرقام على الأقل");
  const empIndex = appState.staffPool.findIndex(s => s.name === window.currentEmployee.name);
  if (empIndex !== -1) {
    appState.staffPool[empIndex].pin = newPin;
    appState.staffPool[empIndex].pinChanged = true;
    window.currentEmployee = appState.staffPool[empIndex];
    saveToCloud();
    alert("✅ تم حفظ رقمك السري الجديد بنجاح!");
  }
  document.getElementById("changePinOverlay").style.display = "none";
}
function skipPersonalPin() { document.getElementById("changePinOverlay").style.display = "none"; }

function applyAllUI() {
  document.documentElement.style.setProperty("--primary", appState.color || "#1e3a8a");
  if (typeof renderTable === "function") renderTable();
  if (typeof renderPool === "function") renderPool();
  if (typeof renderReports === "function") renderReports();
  if (typeof renderDecisions === "function") renderDecisions();
  if (typeof renderCustomIcons === "function") renderCustomIcons();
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
        alert("تفاصيل الخطأ: " + e.message);
    return pinInput === (appState.pin || "1234");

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
  appState.staffPool.push({ name, comp: comp || "—", pin, pinChanged: false, role });
  document.getElementById("poolName").value = ""; document.getElementById("poolComp").value = ""; document.getElementById("poolPin").value = "";
  renderPool(); saveToCloud();
  alert(`✅ تم حفظ الموظف (${name}) في السجل الدائم!`);
}

function renderPool() {
  const poolBox = document.getElementById("poolList");
  if (!poolBox) return;
  const totalCount = appState.staffPool.length;
  const headerHtml = `<div class="item-card" style="background:rgba(21,128,61,0.1); border-right:4px solid var(--green); font-weight:bold;">📊 إجمالي عدد الموظفين المسجلين: ${totalCount} موظف</div>`;
  poolBox.innerHTML = totalCount === 0 ? headerHtml + `<div class="item-card">لا يوجد موظفون مسجلون في السجل بعد.</div>` : headerHtml + appState.staffPool.map((s, i) => `
    <div class="item-card" style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
      <div><strong>${i + 1}. ${s.name}</strong> <span style="color:var(--muted);">(${s.comp})</span><br><small style="color:var(--green); font-weight:bold;">🏷️ ${s.role} | 🔒 الحساب: ${s.pinChanged ? "مُفعّل ✅" : "مؤقت ⏳"}</small></div>
      ${isAdmin ? `<button class="del-btn" onclick="if(confirm('هل تريد حذف الموظف ${s.name} نهائياً؟')){ appState.staffPool.splice(${i},1); renderPool(); saveToCloud(); }">حذف 🗑️</button>` : ""}
    </div>`).join("");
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

function addReport() {
  const machine = document.getElementById("repMachine").value, done = document.getElementById("repDone").value.trim(), dropped = document.getElementById("repDropped").value.trim();
  if (!done && !dropped) return alert("اكتب تفاصيل التقرير");
  appState.reports.unshift({ machine, done: done || "—", dropped: dropped || "—", date: new Date().toLocaleString("ar-SA") });
  document.getElementById("repDone").value = ""; document.getElementById("repDropped").value = ""; renderReports(); saveToCloud();
}
function renderReports() { document.getElementById("reportsList").innerHTML = appState.reports.map(r => `<div class="item-card"><strong>${r.machine}</strong> (${r.date})<br>✅ المنجز: ${r.done}<br>⛔ المستغنى عنه: ${r.dropped}</div>`).join(""); }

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
  openView("adminPanelView");
}

function openScheduleEditor() { if (requireAdminGuard()) { openView("scheduleEditorView"); renderAdminEditor(); } }

function renderAdminEditor() {
  if (!requireAdminGuard()) return;
  const m = document.getElementById("edMachine").value, s = document.getElementById("edShift").value, box = document.getElementById("adminEditorContainer");
  if (!box) return;
  box.innerHTML = roleHeaders.map(r => {
    const key = `m${m}_s${s}_${r.key}`, list = appState.schedule[key] || new Array(), matchingStaff = appState.staffPool.filter(st => st.role === r.title);
    const options = `<option value="">-- اختر من (${r.title}) المسجلين (${matchingStaff.length}) --</option>` + matchingStaff.map((st, idx) => `<option value="${idx}">${st.name} (${st.comp})</option>`).join("");
    const assignedHtml = list.map((emp, idx) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px;background:rgba(0,0,0,0.06);border-radius:6px;margin-top:6px;"><span><strong>${emp.name}</strong> (${emp.comp})</span><button class="del-btn" onclick="appState.schedule['${key}'].splice(${idx},1); renderAdminEditor();">حذف</button></div>`).join("");
    return `<div class="item-card"><strong>${r.title}</strong><select style="margin-top:6px;" onchange="if(this.value!==''){ const listMatch = appState.staffPool.filter(st => st.role === '${r.title}'); const st = listMatch[this.value]; if(!appState.schedule['${key}']) appState.schedule['${key}']=new Array(); appState.schedule['${key}'].push({name:st.name, comp:st.comp}); renderAdminEditor(); }">${options}</select><div style="display:flex; gap:5px; margin-top:6px;"><input type="text" id="quickName_${r.key}" placeholder="أو اكتب اسماً جديداً..." style="margin:0; flex:2;" /><input type="text" id="quickComp_${r.key}" placeholder="الكمبيوتر" style="margin:0; flex:1;" /><button class="sm-btn" style="background:var(--green); white-space:nowrap;" onclick="quickAddStaffToRole('${key}', '${r.key}', '${r.title}')">+ إضافة</button></div>${assignedHtml}</div>`;
  }).join("");
}

function quickAddStaffToRole(key, rKey, rTitle) {
  if (!requireAdminGuard()) return;
  const name = document.getElementById(`quickName_${rKey}`).value.trim(), comp = document.getElementById(`quickComp_${rKey}`).value.trim() || "—";
  if (!name) return alert("اكتب اسم الموظف أولاً");
  if (!appState.schedule[key]) appState.schedule[key] = new Array();
  appState.schedule[key].push({ name, comp });
  if (!appState.staffPool.some(s => s.name === name && s.role === rTitle)) appState.staffPool.push({ name, comp, role: rTitle });
  renderAdminEditor();
}

async function publishScheduleToHome() {
  if (!requireAdminGuard()) return;
  currentMachine = parseInt(document.getElementById("edMachine").value);
  currentShift = parseInt(document.getElementById("edShift").value);
  renderTable(); await saveToCloud();
  alert("✅ تم اعتماد الجدول وإرساله للصفحة الرئيسية للجميع!");
  goHome();
}
// =========================================================
// نظام "إثبات حالة" المتكامل: إرسال للموظف + إشعار علوي + (موافق أو رافض) + طباعة A4
// =========================================================
(function initIncidentProofWorkflow() {
  setInterval(() => {
    const adminPanel = document.getElementById("adminPanelView");
    if (adminPanel && !document.getElementById("btnOpenIncidentProof")) {
      const btn = document.createElement("button");
      btn.id = "btnOpenIncidentProof";
      btn.className = "submit-btn";
      btn.style.cssText = "background:#991b1b; margin-top:8px;";
      btn.innerHTML = "📄 إثبات حالة (إرسال وتوقيع الموظف)";
      btn.onclick = openIncidentProofView;
      adminPanel.appendChild(btn);
    }
    checkEmployeePendingProofs();
  }, 800);

  function checkEmployeePendingProofs() {
    const homeView = document.getElementById("homeView");
    if (!homeView || typeof appState === "undefined" || !Array.isArray(appState.incidentProofs)) return;

    const emp = window.currentEmployee;
    const existingBanner = document.getElementById("empProofAlertBanner");

    if (!emp || !emp.name) {
      if (existingBanner) existingBanner.remove();
      return;
    }

    const pending = appState.incidentProofs.find(p => !p.responded && p.empName === emp.name);

    if (pending) {
      if (!existingBanner) {
        const banner = document.createElement("div");
        banner.id = "empProofAlertBanner";
        banner.style.cssText = "background:linear-gradient(135deg,#991b1b,#b91c1c); color:#fff; padding:12px 14px; border-radius:12px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; box-shadow:0 4px 14px rgba(185,28,28,0.4); border:1.5px solid #fca5a5;";
        banner.innerHTML = `
          <div>
            <div style="font-weight:900; font-size:0.92rem;">📩 لديك خطاب إداري (إثبات حالة) بانتظار اطلاعك</div>
            <div style="font-size:0.78rem; color:#fee2e2; margin-top:2px;">اضغط هنا لقراءة التفاصيل، كتابة إفادتك، واختيار (موافق أو رافض)</div>
          </div>
          <span style="background:#fff; color:#991b1b; font-weight:900; padding:6px 12px; border-radius:8px; font-size:0.8rem; white-space:nowrap;">فتح ✍️</span>
        `;
        banner.onclick = () => openEmployeeSignModal(pending.id);
        homeView.prepend(banner);
      }
    } else if (existingBanner) {
      existingBanner.remove();
    }
  }

  function ensureAdminIncidentView() {
    if (document.getElementById("incidentProofView")) return;
    const container = document.querySelector(".container") || document.body;
    const view = document.createElement("div");
    view.id = "incidentProofView";
    view.className = "sub-view";
    view.innerHTML = `
      <div class="back-bar">
        <strong>📄 تحرير وإرسال: إثبات حالة</strong>
        <button class="back-btn" onclick="openView('adminPanelView')">رجوع ↩</button>
      </div>

      <div style="background:#ffffff; color:#111111; border:1.5px solid #cbd5e1; border-radius:10px; padding:14px; margin-bottom:10px;">
        <div style="text-align:center; border-bottom:1.5px solid #334155; padding-bottom:8px; margin-bottom:12px;">
          <div style="font-weight:900; font-size:1rem; color:#111;">مجمع الملك فهد لطباعة المصحف الشريف</div>
          <div style="font-weight:700; font-size:0.85rem; color:#15803d;">دائرة الإنتاج - قسم الطباعة الشريطية</div>
          <div style="font-weight:900; font-size:1.3rem; color:#991b1b; margin-top:6px;">إثبات حالة</div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
          <div>
            <label style="font-weight:bold; color:#111; font-size:0.82rem;">التاريخ والوقت:</label>
            <input type="text" id="incDate" style="background:#f8fafc !important; color:#111 !important; border:1px solid #94a3b8 !important;" />
          </div>
          <div>
            <label style="font-weight:bold; color:#111; font-size:0.82rem;">الآلة / الوردية:</label>
            <input type="text" id="incMachineShift" placeholder="مثال: كومباكتا 1 - الصباح" style="background:#f8fafc !important; color:#111 !important; border:1px solid #94a3b8 !important;" />
          </div>
        </div>

        <div style="margin-bottom:10px;">
          <label style="font-weight:800; color:#991b1b; display:block; margin-bottom:4px; font-size:0.85rem;">1. وصف الحالة / تفاصيل الخطأ المسجل:</label>
          <textarea id="incErrorDesc" rows="4" placeholder="يكتب المسؤول هنا تفاصيل الحالة أو الخطأ المسجل بدقة..." style="width:100%; background:#ffffff !important; color:#111 !important; border:1.5px solid #64748b !important; font-weight:600;"></textarea>
        </div>

        <div style="margin-bottom:10px;">
          <label style="font-weight:800; color:#1e3a8a; display:block; margin-bottom:4px; font-size:0.85rem;">2. اسم الموظف المعني (سيصله إشعار فوري للرد):</label>
          <select id="incEmpSelect" style="background:#f8fafc !important; color:#111 !important; border:1.5px solid #2563eb !important; font-weight:800;">
            <option value="">-- اختر الموظف من السجل الدائم --</option>
          </select>
        </div>

        <div style="margin-bottom:8px;">
          <label style="font-weight:800; color:#111; display:block; margin-bottom:4px; font-size:0.85rem;">3. مربع الملاحظات / إفادة الموظف (يُترك فارغاً ليكتب فيه الموظف رده):</label>
          <textarea id="incSecondBox" rows="3" placeholder="مربع إضافي لإفادة الموظف أو التوجيه الإداري..." style="width:100%; background:#f8fafc !important; color:#111 !important; border:1px solid #94a3b8 !important;"></textarea>
        </div>
      </div>

      <button class="submit-btn" style="background:#15803d;" onclick="sendIncidentProofToEmployee()">📤 حفظ وإرسال للموظف للاطلاع والرد ✅</button>

      <h4 style="margin:14px 0 6px;">📂 سجل محاضر إثبات الحالة وحالة رد الموظفين:</h4>
      <div id="incidentProofList"></div>
    `;
    container.appendChild(view);
  }

  window.openIncidentProofView = function () {
    if (typeof requireAdminGuard === "function" && !requireAdminGuard()) return;
    ensureAdminIncidentView();
    document.getElementById("incDate").value = new Date().toLocaleString("ar-SA");
    document.getElementById("incErrorDesc").value = "";
    document.getElementById("incSecondBox").value = "";

    const sel = document.getElementById("incEmpSelect");
    if (sel && typeof appState !== "undefined" && Array.isArray(appState.staffPool)) {
      sel.innerHTML = `<option value="">-- اختر الموظف من السجل الدائم --</option>` +
        appState.staffPool.map((s, idx) => `<option value="${idx}">${s.name} (كمبيوتر: ${s.comp}) - ${s.role}</option>`).join("");
    }
    renderIncidentProofList();
    openView("incidentProofView");
  };

  window.sendIncidentProofToEmployee = async function () {
    if (typeof requireAdminGuard === "function" && !requireAdminGuard()) return;
    const empIdx = document.getElementById("incEmpSelect").value;
    const desc = document.getElementById("incErrorDesc").value.trim();
    const box2 = document.getElementById("incSecondBox").value.trim();
    const dt = document.getElementById("incDate").value.trim();
    const ms = document.getElementById("incMachineShift").value.trim() || "غير محدد";

    if (empIdx === "" || !desc) return alert("⚠️ يرجى اختيار الموظف وكتابة وصف الحالة أولاً.");
    const staffObj = appState.staffPool[empIdx];

    if (!appState.incidentProofs) appState.incidentProofs = [];
    appState.incidentProofs.unshift({
      id: Date.now(),
      date: dt,
      machineShift: ms,
      empName: staffObj.name,
      empComp: staffObj.comp,
      empRole: staffObj.role,
      errorDesc: desc,
      adminNote: box2,
      empReply: "",
      decision: "",
      responded: false,
      respondedAt: ""
    });

    renderIncidentProofList();
    if (typeof saveToCloud === "function") await saveToCloud();
    alert(`✅ تم إرسال "إثبات حالة" إلى الموظف (${staffObj.name})؛ سيظهر له إشعار علوي للاطلاع والاختيار بين (موافق أو رافض).`);
  };

  window.openEmployeeSignModal = function (proofId) {
    const item = (appState.incidentProofs || []).find(p => p.id === proofId);
    if (!item) return;

    let modal = document.getElementById("empSignProofModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "empSignProofModal";
      modal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.88); z-index:99999; display:flex; align-items:center; justify-content:center; padding:12px; overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.style.display = "flex";
    modal.innerHTML = `
      <div style="background:#ffffff; color:#111111; border-radius:12px; padding:16px; width:100%; max-width:520px; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
        <div style="text-align:center; border-bottom:1.5px solid #334155; padding-bottom:8px; margin-bottom:10px;">
          <div style="font-weight:900; font-size:0.95rem;">مجمع الملك فهد لطباعة المصحف الشريف</div>
          <div style="font-size:0.82rem; color:#15803d; font-weight:700;">دائرة الإنتاج - قسم الطباعة الشريطية</div>
          <div style="font-weight:900; font-size:1.3rem; color:#991b1b; margin-top:4px;">إثبات حالة</div>
        </div>

        <div style="font-size:0.82rem; background:#f8fafc; padding:6px 10px; border-radius:6px; border:1px solid #cbd5e1; margin-bottom:8px;">
          <strong>التاريخ:</strong> ${item.date} &nbsp;|&nbsp; <strong>الآلة/الوردية:</strong> ${item.machineShift}
        </div>

        <div style="margin-bottom:8px;">
          <strong style="font-size:0.85rem; color:#991b1b;">1. وصف الحالة / تفاصيل الخطأ المسجل:</strong>
          <div style="background:#fef2f2; border:1px solid #fca5a5; padding:8px; border-radius:6px; margin-top:4px; font-size:0.88rem; line-height:1.5; white-space:pre-line;">${item.errorDesc}</div>
        </div>

