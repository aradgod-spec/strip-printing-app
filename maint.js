// =========================================================================
// نظام استقبال وتصفية بلاغات الصيانة (3 مكاين × 3 ورديات) + صوت التنبيه
// =========================================================================
window.maintFilterMachine = "الكل";
window.maintFilterShift = "الكل";

function playMaintenanceBell() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();

    [0, 0.28].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 880 : 1174.66, ctx.currentTime + delay);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.46);
    });
  } catch (e) {
    console.warn("تعذر تشغيل صوت التنبيه:", e);
  }
}

function getCurrentShiftLabel() {
  if (typeof currentShift !== "undefined") {
    if (currentShift === 0) return "الصباح";
    if (currentShift === 1) return "المساء";
    if (currentShift === 2) return "الليل";
  }
  const h = new Date().getHours();
  if (h >= 6 && h < 14) return "الصباح";
  if (h >= 14 && h < 22) return "الظهر";
  return "الليل";
}

addMaint = async function () {
  const machine = document.getElementById("maintMachine")?.value || "آلة كومباكتا 1";
  const machines = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftEl = document.getElementById("maintShiftSelect");
  const shiftName = shiftEl ? shiftEl.value : getCurrentShiftLabel();
  const issue = document.getElementById("maintIssue")?.value?.trim();
  if (!issue) return alert("اكتب وصف العطل أولاً");

  if (!appState.maint) appState.maint = [];
  appState.maint.unshift({
    id: Date.now(),
    machine,
    machineIdx: machines.indexOf(machine),
    shift: shiftName,
    issue,
    fixed: false,
    date: new Date().toLocaleString("ar-SA")
  });
  document.getElementById("maintIssue").value = "";
  applyAllUI();
  if (typeof saveToCloud === "function") await saveToCloud();
  renderMaint();
  alert("✅ تم إرسال العطل إلى قسم الصيانة وحفظه.");
};

function getOpenMaintenanceItems() {
  const openMaint = (appState.maint || []).filter(m => !m.fixed).map(m => ({
    machine: m.machine || "غير محدد",
    shift: m.shift || "—",
    text: m.issue || ""
  }));
  const openSheets = (appState.maintenanceJobSheets || [])
    .filter(s => s && s.maintenance?.status !== "تم الإصلاح" && s.maintenance?.status !== "مكتمل" && s.maintenance?.status !== "تمت المعالجة")
    .map(s => ({
      machine: s.leader?.machine || s.machine || "آلة",
      shift: s.leader?.shift || s.shift || "—",
      text: s.title || "نموذج طلب صيانة"
    }));
  return [...openMaint, ...openSheets];
}

window.renderMaint = function () {
  const box = document.getElementById("maintContainer");
  if (!box) return;
  const machines = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shifts = ["الصباح", "المساء", "الليل"];

  box.innerHTML = `
    <div class="item-card" style="border-right:4px solid #dc2626;">
      <strong style="display:block;margin-bottom:8px;">🛠️ تسجيل وإرسال عطل إلى قسم الصيانة</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <label style="font-weight:bold;">الآلة
          <select id="maintMachine">${machines.map(m => `<option value="${m}">${m}</option>`).join("")}</select>
        </label>
        <label style="font-weight:bold;">الوردية
          <select id="maintShiftSelect">${shifts.map(s => `<option value="${s}">${s}</option>`).join("")}</select>
        </label>
      </div>
      <textarea id="maintIssue" rows="3" placeholder="اكتب وصف العطل هنا..." style="margin-top:8px;"></textarea>
      <button type="button" onclick="addMaint()" class="submit-btn" style="background:#dc2626;">📤 إرسال العطل للصيانة</button>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;">
      ${["الكل", ...machines].map(m => `<button type="button" onclick="window.maintFilterMachine=${JSON.stringify(m)};renderMaint()" style="padding:6px 10px;border-radius:8px;border:1px solid #94a3b8;font-weight:bold;background:${window.maintFilterMachine === m ? "#1e3a8a" : "#fff"};color:${window.maintFilterMachine === m ? "#fff" : "#0f172a"};">${m}</button>`).join("")}
    </div>
  `;

  const openItems = getOpenMaintenanceItems();
  const prevCount = Number(sessionStorage.getItem("lastMaintAlertCount") || 0);
  if (openItems.length) {
    const latest = openItems[0];
    const banner = document.createElement("div");
    banner.style.cssText = "background:#fef2f2;border:2px solid #dc2626;color:#991b1b;padding:10px;border-radius:10px;margin-bottom:8px;font-weight:bold;";
    banner.innerHTML = `🔔 تنبيه صيانة (${openItems.length} بلاغ نشط)<br><small>آخر رسالة من: ${latest.machine} — وردية ${latest.shift}</small>`;
    box.appendChild(banner);
  }

  const machineFilter = window.maintFilterMachine || "الكل";
  (appState.maint || []).forEach(item => {
    if (item.fixed) return;
    if (machineFilter !== "الكل" && item.machine !== machineFilter) return;
    const card = document.createElement("div");
    card.className = "item-card";
    card.style.borderRight = "4px solid #dc2626";
    card.innerHTML = `<strong>بلاغ عطل: ${item.machine || "غير محدد"}</strong><div>الوردية: ${item.shift || "—"} | ${item.date || ""}</div><div style="margin-top:5px;">${item.issue || "—"}</div>`;
    box.appendChild(card);
  });

  (appState.maintenanceJobSheets || []).forEach(sheet => {
    const d = sheet.leader || {};
    if (machineFilter !== "الكل" && d.machine !== machineFilter) return;
    const card = document.createElement("div");
    card.className = "item-card";
    card.style.borderRight = "4px solid #7c2d12";
    card.innerHTML = `
      <strong>طلب صيانة ${d.number || "—"}: ${d.machine || "غير محدد"}</strong>
      <div>الوردية: ${d.shift || "—"} | الحالة: ${sheet.maintenance?.status || "قيد الصيانة"}</div>
      <div style="margin-top:5px;">العطل: ${d.description || "—"}</div>
      <textarea id="mjs-maint-work-${sheet.id}" rows="3" placeholder="عمل الصيانة..." style="margin-top:6px;">${sheet.maintenance?.work || ""}</textarea>
      <button type="button" onclick="saveMaintenanceJobRepair(${sheet.id})" class="submit-btn" style="background:#15803d;">✅ حفظ إدخال الصيانة</button>
      <button type="button" onclick="openMaintenanceJobModal(${sheet.id})" class="submit-btn" style="background:#1e3a8a;">📄 عرض النموذج A4</button>
    `;
    box.appendChild(card);
  });

  if (!(appState.maint || []).length && !(appState.maintenanceJobSheets || []).length) {
    const empty = document.createElement("div");
    empty.className = "item-card";
    empty.textContent = "لا توجد بلاغات صيانة واردة حالياً.";
    box.appendChild(empty);
  }

  sessionStorage.setItem("lastMaintAlertCount", String(openItems.length));
};

// فحص السحابة كل 8 ثوانٍ إذا كانت شاشة الصيانة مفتوحة حالياً
setInterval(async () => {
  const maintView = document.getElementById("maintView");
  const isMaintVisible = maintView && window.getComputedStyle(maintView).display !== "none";
  if (isMaintVisible && typeof syncFromCloud === "function") {
    await syncFromCloud();
  }
}, 8000);
