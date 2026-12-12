window.currentEmployee = null;

function verifyEmployeeLogin() {
  const name = document.getElementById("loginUserName").value.trim();
  const pin = document.getElementById("loginUserPin").value.trim();
  const errEl = document.getElementById("loginErrMsg");
  const adminPin = String(appState.pin || "1234");

  if (!name || !pin) { errEl.style.display = "block"; return; }

  if ((name === "المسؤول" || name === "جوشن") && pin === adminPin) {
    window.isAdmin = true; isAdmin = true;
    window.currentEmployee = { name: name, role: "المسؤول" };
    document.getElementById("employeeLoginOverlay").style.display = "none";
    document.getElementById("roleBtn").innerText = `${name} 👑`;
    applyAllUI();
    return;
  }

  const empIndex = appState.staffPool.findIndex(s => s.name === name && String(s.pin) === pin);
  if (empIndex !== -1) {
    const emp = appState.staffPool[empIndex];
    window.currentEmployee = emp;
    window.isAdmin = (emp.role === "المسؤول");
    isAdmin = window.isAdmin;
    document.getElementById("roleBtn").innerText = isAdmin ? `${emp.name} 👑` : `👤 ${emp.name}`;
    document.getElementById("employeeLoginOverlay").style.display = "none";
    applyAllUI();
    if (!emp.pinChanged) document.getElementById("changePinOverlay").style.display = "flex";
  } else {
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

function skipPersonalPin() {
  document.getElementById("changePinOverlay").style.display = "none";
}

function applyAllUI() {
  document.documentElement.style.setProperty("--primary", appState.color || "#1e3a8a");
  if (typeof renderTable === "function") renderTable();
  if (typeof renderPool === "function") renderPool();
  if (typeof renderReports === "function") renderReports();
  if (typeof renderDecisions === "function") renderDecisions();
  if (typeof renderCustomIcons === "function") renderCustomIcons();
}

function toggleRole() {
  if (!isAdmin) {
    const p = prompt("أدخل الرقم السري للمسؤول:");
    if (p === appState.pin) { isAdmin = true; document.getElementById("roleBtn").innerText = "مسؤول ✅"; applyAllUI(); }
    else if (p !== null) alert("الرقم السري غير صحيح");
  } else { isAdmin = false; document.getElementById("roleBtn").innerText = "موظف 🔒"; applyAllUI(); }
}

function editShiftTime() {
  const val = prompt("أدخل توقيت الوردية وعدد الساعات:", appState.shiftTimes[currentShift]);
  if (val && val.trim()) { appState.shiftTimes[currentShift] = val.trim(); renderTable(); saveToCloud(); }
}

function openAssign(rKey, rTitle) {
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
  const name = document.getElementById("assignName").value.trim(), comp = document.getElementById("assignComp").value.trim();
  if (!name && !comp) return alert("أدخل الاسم أو الرقم");
  if (!appState.schedule[assignKey]) appState.schedule[assignKey] = [];
  appState.schedule[assignKey].push({ name: name || "بدون اسم", comp: comp || "—" });
  goHome(); renderTable(); saveToCloud();
}
function removeAssigned(key, idx) { appState.schedule[key].splice(idx, 1); renderTable(); saveToCloud(); }

function addToPool() {
  const name = document.getElementById("poolName").value.trim();
  const comp = document.getElementById("poolComp").value.trim();
  const pin = document.getElementById("poolPin").value.trim() || "1111";
  const role = document.getElementById("poolRole").value;
  if (!name) return alert("اكتب اسم الموظف أولاً");

  appState.staffPool.push({ name, comp: comp || "—", pin, pinChanged: false, role });
  document.getElementById("poolName").value = "";
  document.getElementById("poolComp").value = "";
  document.getElementById("poolPin").value = "";
  
  renderPool();
  saveToCloud();
  alert(`✅ تم حفظ الموظف (${name}) بالرقم السري (${pin}) في السجل الدائم!`);
}

function renderPool() {
  const poolBox = document.getElementById("poolList");
  if (!poolBox) return;

  const totalCount = appState.staffPool.length;
  const headerHtml = `<div class="item-card" style="background:rgba(21,128,61,0.1); border-right:4px solid var(--green); font-weight:bold;">
    📊 إجمالي عدد الموظفين المسجلين: ${totalCount} موظف
  </div>`;

  if (totalCount === 0) {
    poolBox.innerHTML = headerHtml + `<div class="item-card">لا يوجد موظفون مسجلون في السجل بعد.</div>`;
    return;
  }

  poolBox.innerHTML = headerHtml + appState.staffPool.map((s, i) => `
    <div class="item-card" style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
      <div>
        <strong>${i + 1}. ${s.name}</strong> <span style="color:var(--muted);">(${s.comp})</span><br>
        <small style="color:var(--green); font-weight:bold;">🏷️ ${s.role} | 🔑 الرقم: ${s.pin || "1111"} ${s.pinChanged ? "(مُحدّث ✅)" : "(مؤقت ⏳)"}</small>
      </div>
      <button class="del-btn" onclick="if(confirm('هل تريد حذف الموظف ${s.name} نهائياً؟')){ appState.staffPool.splice(${i},1); renderPool(); saveToCloud(); }">حذف 🗑️</button>
    </div>
  `).join("");
}


function setThemeColor(c) { appState.color = c; applyAllUI(); saveToCloud(); }
function changePin() {
  const np = document.getElementById("newAdminPin").value.trim();
  if (np.length < 3) return alert("أدخل 3 أرقام على الأقل");
  appState.pin = np; document.getElementById("newAdminPin").value = ""; saveToCloud(); alert("تم تغيير الرقم السري");
}

function addCustomIcon() {
  const emoji = document.getElementById("newIconEmoji").value.trim() || "📌", title = document.getElementById("newIconTitle").value.trim(), body = document.getElementById("newIconBody").value.trim();
  if (!title) return alert("اكتب اسم الأيقونة");
  appState.customIcons.push({ emoji, title, body: body || "لا يوجد محتوى." });
  document.getElementById("newIconEmoji").value = ""; document.getElementById("newIconTitle").value = ""; document.getElementById("newIconBody").value = "";
  renderCustomIcons(); saveToCloud();
}

function renderCustomIcons() {
  document.getElementById("customIconsGrid").innerHTML = appState.customIcons.map((ic, i) => `<div class="icon-card" onclick="openCustomPage(${i})"><span class="icon-emoji">${ic.emoji}</span><div class="icon-title">${ic.title}</div></div>`).join("");
  document.getElementById("customIconsManage").innerHTML = appState.customIcons.map((ic, i) => `<div class="item-card" style="display:flex;justify-content:space-between;"><span>${ic.emoji} ${ic.title}</span><button class="del-btn" onclick="appState.customIcons.splice(${i},1);renderCustomIcons();saveToCloud();">حذف</button></div>`).join("");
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
  const text = document.getElementById("decisionText").value.trim();
  if (!text) return alert("اكتب القرار");
  appState.decisions.unshift({ text, date: new Date().toLocaleString("ar-SA") });
  document.getElementById("decisionText").value = ""; renderDecisions(); saveToCloud();
}

function renderDecisions() { document.getElementById("decisionsList").innerHTML = appState.decisions.map(d => `<div class="item-card" style="border-right:4px solid var(--green);"><small>${d.date}</small><div style="font-weight:700;margin-top:3px;">${d.text}</div></div>`).join("") || `<div class="item-card">لا توجد قرارات حالياً.</div>`; }

syncFromCloud();

function openAdminPanel() {
  if (!isAdmin) {
    const p = prompt("أدخل الرقم السري للمسؤول:");
    if (p === appState.pin) {
      isAdmin = true;
      document.getElementById("roleBtn").innerText = "مسؤول ✅";
      applyAllUI();
    } else if (p !== null) {
      alert("الرقم السري غير صحيح");
      return;
    } else {
      return;
    }
  }
  const summaryBox = document.getElementById("adminSummaryBox");
  if (summaryBox) {
    summaryBox.innerHTML = `<strong>ملخص القسم:</strong><br>👥 الموظفين المسجلين: ${appState.staffPool.length}<br>📝 التقارير اليومية: ${appState.reports.length}<br>📢 القرارات المنشورة: ${appState.decisions.length}`;
  }
  openView("adminPanelView");
}

function openScheduleEditor() {
  openView("scheduleEditorView");
  renderAdminEditor();
}

function renderAdminEditor() {
  const m = document.getElementById("edMachine").value;
  const s = document.getElementById("edShift").value;
  const box = document.getElementById("adminEditorContainer");
  if (!box) return;

  box.innerHTML = roleHeaders.map(r => {
    const key = `m${m}_s${s}_${r.key}`;
    const list = appState.schedule[key] || [];

    const matchingStaff = appState.staffPool.filter(st => st.role === r.title);
    const options = `<option value="">-- اختر من (${r.title}) المسجلين (${matchingStaff.length}) --</option>` +
      matchingStaff.map((st, idx) => `<option value="${idx}">${st.name} (${st.comp})</option>`).join("");

    const assignedHtml = list.map((emp, idx) =>
      `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px;background:rgba(0,0,0,0.06);border-radius:6px;margin-top:6px;">
        <span><strong>${emp.name}</strong> (${emp.comp})</span>
        <button class="del-btn" onclick="appState.schedule['${key}'].splice(${idx},1); renderAdminEditor();">حذف</button>
      </div>`
    ).join("");

    return `<div class="item-card">
      <strong>${r.title}</strong>
      <select style="margin-top:6px;" onchange="if(this.value!==''){ const listMatch = appState.staffPool.filter(st => st.role === '${r.title}'); const st = listMatch[this.value]; if(!appState.schedule['${key}']) appState.schedule['${key}']=[]; appState.schedule['${key}'].push({name:st.name, comp:st.comp}); renderAdminEditor(); }">
        ${options}
      </select>
      <div style="display:flex; gap:5px; margin-top:6px;">
        <input type="text" id="quickName_${r.key}" placeholder="أو اكتب اسماً جديداً..." style="margin:0; flex:2;" />
        <input type="text" id="quickComp_${r.key}" placeholder="الكمبيوتر" style="margin:0; flex:1;" />
        <button class="sm-btn" style="background:var(--green); white-space:nowrap;" onclick="quickAddStaffToRole('${key}', '${r.key}', '${r.title}')">+ إضافة</button>
      </div>
      ${assignedHtml}
    </div>`;
  }).join("");
}

function quickAddStaffToRole(key, rKey, rTitle) {
  const nameInput = document.getElementById(`quickName_${rKey}`);
  const compInput = document.getElementById(`quickComp_${rKey}`);
  const name = nameInput.value.trim();
  const comp = compInput.value.trim() || "—";
  if (!name) return alert("اكتب اسم الموظف أولاً");

  if (!appState.schedule[key]) appState.schedule[key] = [];
  appState.schedule[key].push({ name, comp });

  const exists = appState.staffPool.some(s => s.name === name && s.role === rTitle);
  if (!exists) {
    appState.staffPool.push({ name, comp, role: rTitle });
  }
  renderAdminEditor();
}

async function publishScheduleToHome() {
  currentMachine = parseInt(document.getElementById("edMachine").value);
  currentShift = parseInt(document.getElementById("edShift").value);
  renderTable();
  await saveToCloud();
  alert("✅ تم اعتماد الجدول وإرساله للصفحة الرئيسية للجميع!");
  goHome();
}
