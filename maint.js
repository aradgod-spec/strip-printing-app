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
    if (currentShift === 0 || currentShift === 1) return "الصباح";
    if (currentShift === 2) return "الظهر";
    if (currentShift === 3) return "الليل";
  }
  const h = new Date().getHours();
  if (h >= 6 && h < 14) return "الصباح";
  if (h >= 14 && h < 22) return "الظهر";
  return "الليل";
}

addMaint = function () {
  const machine = document.getElementById("maintMachine")?.value || "آلة كومباكتا 1";
  const shiftEl = document.getElementById("maintShiftSelect");
  const shiftName = shiftEl ? shiftEl.value : getCurrentShiftLabel();
  const issue = document.getElementById("maintIssue")?.value?.trim();
  if (!issue) return alert("اكتب وصف العطل أولاً");

  if (!appState.maint) appState.maint = [];
  appState.maint.unshift({
    machine,
    shift: shiftName,
    issue,
    fixed: false,
    date: new Date().toLocaleString("ar-SA")
  });
  document.getElementById("maintIssue").value = "";
  applyAllUI();
  saveToCloud();
};

function getOpenMaintenanceItems() {
  const openMaint = (appState.maint || []).filter(m => !m.fixed).map(m => ({
    machine: m.machine || "غير محدد",
    shift: m.shift || "—",
    text: m.issue || ""
  }));
  const openSheets = (appState.maintenanceJobSheets || [])
    .filter(s => s && s.status !== "تم الإصلاح" && s.status !== "مكتمل")
    .map(s => ({
      machine: s.machine || "آلة",
      shift: s.shift || "—",
      text: s.title || "نموذج طلب صيانة"
    }));
  return [...openMaint, ...openSheets];
}

const _baseRenderMaint = renderMaint;
renderMaint = function () {
  _baseRenderMaint.apply(this, arguments);
  const box = document.getElementById("maintContainer");
  if (!box) return;

  const machineSelect = document.getElementById("maintMachine");
  if (machineSelect && !document.getElementById("maintShiftSelect")) {
    const shiftSel = document.createElement("select");
    shiftSel.id = "maintShiftSelect";
    shiftSel.style.marginTop = "6px";
    const curS = getCurrentShiftLabel();
    shiftSel.innerHTML = `
      <option value="الصباح" ${curS === "الصباح" ? "selected" : ""}>وردية الصباح</option>
      <option value="الظهر" ${curS === "الظهر" ? "selected" : ""}>وردية الظهر</option>
      <option value="الليل" ${curS === "الليل" ? "selected" : ""}>وردية الليل</option>
    `;
    machineSelect.insertAdjacentElement("afterend", shiftSel);
  }

  const filterBar = document.createElement("div");
  filterBar.style.cssText = "background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:8px; margin-bottom:10px; display:flex; flex-direction:column; gap:6px;";
  filterBar.innerHTML = `
    <div style="font-size:0.76rem; font-weight:bold; color:#1e3a8a;">🔍 تصفية البلاغات الواردة:</div>
    <div style="display:flex; flex-wrap:wrap; gap:5px;">
      ${["الكل", "آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"].map(m => `
        <button type="button" onclick="window.maintFilterMachine='${m}'; renderMaint();"
          style="padding:4px 9px; border-radius:8px; font-size:0.74rem; font-weight:bold; cursor:pointer;
          background:${window.maintFilterMachine === m ? '#1e3a8a' : '#fff'};
          color:${window.maintFilterMachine === m ? '#fff' : '#0f172a'};
          border:1px solid #94a3b8;">${m}</button>
      `).join("")}
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:5px;">
      ${["الكل", "الصباح", "الظهر", "الليل"].map(sh => `
        <button type="button" onclick="window.maintFilterShift='${sh}'; renderMaint();"
          style="padding:4px 9px; border-radius:8px; font-size:0.74rem; font-weight:bold; cursor:pointer;
          background:${window.maintFilterShift === sh ? '#15803d' : '#fff'};
          color:${window.maintFilterShift === sh ? '#fff' : '#0f172a'};
          border:1px solid #94a3b8;">${sh === "الكل" ? "كل الورديات" : "وردية " + sh}</button>
      `).join("")}
    </div>
  `;
  box.insertAdjacentElement("afterbegin", filterBar);

  box.querySelectorAll(".item-card").forEach(card => {
    const txt = card.innerText || "";
    if (txt.includes("لا توجد")) return;
    const matchM = window.maintFilterMachine === "الكل" || txt.includes(window.maintFilterMachine);
    const matchS = window.maintFilterShift === "الكل" || txt.includes(window.maintFilterShift);
    card.style.display = (matchM && matchS) ? "" : "none";
  });

  const openItems = getOpenMaintenanceItems();
  const openCount = openItems.length;
  const prevCount = Number(sessionStorage.getItem("lastMaintAlertCount") || 0);

  if (openCount > 0) {
    const latest = openItems[0];
    const banner = document.createElement("div");
    banner.id = "maintAlertBanner";
    banner.style.cssText = "background:#fef2f2; border:2px solid #dc2626; color:#991b1b; padding:10px 12px; border-radius:10px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; gap:8px; font-weight:bold;";
    banner.innerHTML = `
      <div>
        <div>🔔 تنبيه صيانة (${openCount} بلاغ نشط)</div>
        <small style="color:#7f1d1d;">آخر رسالة من: ${latest.machine} — وردية ${latest.shift}</small>
      </div>
      <button type="button" onclick="playMaintenanceBell()" style="background:#dc2626; color:#fff; border:none; border-radius:8px; padding:6px 10px; font-weight:bold; cursor:pointer; white-space:nowrap;">🔊 تجربة الصوت</button>
    `;
    box.insertAdjacentElement("afterbegin", banner);

    // يرن الصوت عند فتح شاشة الصيانة أو وصول بلاغ جديد
    const maintView = document.getElementById("maintView");
    const isMaintVisible = maintView && window.getComputedStyle(maintView).display !== "none";
    if (isMaintVisible && openCount > prevCount) {
      playMaintenanceBell();
    }
  }
  sessionStorage.setItem("lastMaintAlertCount", String(openCount));
};

// فحص السحابة كل 8 ثوانٍ إذا كانت شاشة الصيانة مفتوحة حالياً
setInterval(async () => {
  const maintView = document.getElementById("maintView");
  const isMaintVisible = maintView && window.getComputedStyle(maintView).display !== "none";
  if (isMaintVisible && typeof syncFromCloud === "function") {
    await syncFromCloud();
  }
}, 8000);
