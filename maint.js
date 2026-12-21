function renderMaint() {
  const box = document.getElementById("maintContainer");
  if (!box) return;
  const list = appState.maint || [];
  const sheets = Array.isArray(appState.maintenanceJobSheets) ? appState.maintenanceJobSheets : [];
  box.innerHTML = `
    <select id="maintMachine">
      <option value="آلة كومباكتا 1">آلة كومباكتا 1</option>
      <option value="آلة كومباكتا 2">آلة كومباكتا 2</option>
      <option value="آلة الروتمان">آلة الروتمان</option>
    </select>
    <textarea id="maintIssue" rows="2" placeholder="اكتب وصف العطل أو الصيانة المطلوبة..."></textarea>
    <button class="submit-btn" style="background:#dc2626;" onclick="addMaint()">🛠️ إرسال بلاغ الصيانة</button>
    <div style="margin-top:12px;border-top:2px solid var(--border);padding-top:10px;">
      <strong style="display:block;margin-bottom:8px;">🛠️ نماذج طلب صيانة الآلة الواردة</strong>
      ${sheets.map(sheet => renderMaintenanceJobCard(sheet, "maint")).join("") || `<div class="item-card">لا توجد نماذج صيانة واردة.</div>`}
    </div>
    ${list.map((m, i) => `
      <div class="item-card" style="border-right:4px solid ${m.fixed ? '#15803d' : '#dc2626'};">
        <div style="display:flex;justify-content:space-between;"><strong>${m.machine}</strong><small>${m.fixed ? 'تم الإصلاح ✅' : 'قيد الصيانة ⏳'}</small></div>
        <div style="margin:4px 0;">${m.issue}</div>
        <small style="color:var(--muted);">${m.date}</small>
        ${isAdmin ? `<div style="margin-top:6px;"><button class="sm-btn" style="background:var(--green);" onclick="toggleMaintFix(${i})">${m.fixed ? 'إعادة فتح' : 'تأكيد الإصلاح'}</button></div>` : ""}
      </div>`).join("") || `<div class="item-card">لا توجد بلاغات صيانة حالياً.</div>`}
  `;
}

function addMaint() {
  const machine = document.getElementById("maintMachine").value;
  const issue = document.getElementById("maintIssue").value.trim();
  if (!issue) return alert("اكتب وصف العطل أولاً");
  if (!appState.maint) appState.maint = [];
  appState.maint.unshift({ machine, issue, fixed: false, date: new Date().toLocaleString("ar-SA") });
  applyAllUI(); saveToCloud();
}

function toggleMaintFix(i) {
  appState.maint[i].fixed = !appState.maint[i].fixed;
  applyAllUI(); saveToCloud();
}

