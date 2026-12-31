const stopReasons = [
  { ar: "بداية التشغيل", en: "Start Shift" },
  { ar: "نهاية التشغيل", en: "Finish Shift" },
  { ar: "تغيير بليت", en: "Plate Change" },
  { ar: "انتظار مراقبة", en: "Wait Q.C" },
  { ar: "عمل رتوش", en: "Retouch" },
  { ar: "انتظار بليت", en: "Plate Wait" },
  { ar: "تغيير بلانشية", en: "Blanket Change" },
  { ar: "عطل ميكانيكي", en: "Mech. Stop" },
  { ar: "عطل كهربائي", en: "Elec. Stop" },
  { ar: "انقطاع ورقي", en: "Paper Break" },
  { ar: "طباعة", en: "Print" },
  { ar: "تضبيط آلة", en: "Press Adjust" },
  { ar: "تمسيح بلانشية", en: "Clen Blanket" },
  { ar: "تغيير ملزمة", en: "Chang Sig" },
  { ar: "سحب بروفة", en: "Proof" },
  { ar: "أخرى", en: "Others" }
];

let srGridState = Array.from({ length: 16 }, () => Array(32).fill(false));

function openShiftReport() {
  openView("shiftReportView");
  renderShiftReportForm();
}

function formatQuarters(qCount) {
  if (!qCount) return "0:00";
  const hrs = Math.floor(qCount / 4);
  const mins = (qCount % 4) * 15;
  return `${hrs}:${mins === 0 ? "00" : mins}`;
}

function toggleQuarterCell(rIdx, qIdx) {
  srGridState[rIdx][qIdx] = !srGridState[rIdx][qIdx];
  const cell = document.getElementById(`qcell_${rIdx}_${qIdx}`);
  if (cell) {
    cell.style.background = srGridState[rIdx][qIdx] ? "#dc2626" : "";
    cell.style.color = srGridState[rIdx][qIdx] ? "#fff" : "";
  }
  const rowTotal = srGridState[rIdx].filter(Boolean).length;
  const rowSumEl = document.getElementById(`rowSum_${rIdx}`);
  if (rowSumEl) rowSumEl.innerText = formatQuarters(rowTotal);

  let grandQuarters = 0;
  srGridState.forEach(row => grandQuarters += row.filter(Boolean).length);
  const grandEl = document.getElementById("srGrandHours");
  if (grandEl) {
    grandEl.innerText = `${formatQuarters(grandQuarters)} / 8:00 ساعات`;
    grandEl.style.color = grandQuarters === 32 ? "#15803d" : "#dc2626";
  }
}

function renderShiftReportForm() {
  const box = document.getElementById("shiftReportContainer");
  if (!box) return;

  const gridRowsHtml = stopReasons.map((st, rIdx) => {
    const qCells = Array.from({ length: 32 }, (_, qIdx) => {
      const qLabel = [15, 30, 45, 60][qIdx % 4];
      const active = srGridState[rIdx][qIdx];
      const borderLeft = (qIdx % 4 === 3) ? "border-left:2px solid #0f172a;" : "border-left:1px solid #cbd5e1;";
      return `<td id="qcell_${rIdx}_${qIdx}" onclick="toggleQuarterCell(${rIdx},${qIdx})"
        style="cursor:pointer; text-align:center; font-size:0.62rem; padding:4px 1px; min-width:21px; user-select:none; ${borderLeft} background:${active ? '#dc2626' : ''}; color:${active ? '#fff' : ''};">
        ${qLabel}
      </td>`;
    }).join("");

    const rSum = formatQuarters(srGridState[rIdx].filter(Boolean).length);
    return `
      <tr style="border-bottom:1px solid var(--border);">
        <td style="background:#dcfce7; color:#15803d; font-weight:700; font-size:0.7rem; padding:4px; white-space:nowrap; position:sticky; right:0; z-index:2; border-left:2px solid #0f172a;">
          ${st.ar}<br><small style="color:#1e3a8a;">${st.en}</small>
        </td>
        ${qCells}
        <td id="rowSum_${rIdx}" style="font-weight:800; font-size:0.74rem; text-align:center; padding:4px; background:#f8fafc; min-width:44px;">${rSum}</td>
      </tr>`;
  }).join("");

  box.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
      <div>
        <label style="font-size:0.74rem;font-weight:700;">الآلة (MACHINE):</label>
        <select id="srMachine" onchange="autoFillCrew()">
          <option value="0">آلة كومباكتا 1</option>
          <option value="1">آلة كومباكتا 2</option>
          <option value="2">آلة الروتمان</option>
        </select>
      </div>
      <div>
        <label style="font-size:0.74rem;font-weight:700;">الوردية (SHIFT):</label>
        <select id="srShift" onchange="autoFillCrew()">
          <option value="0">صباح A.M</option>
          <option value="1">مساء P.M</option>
          <option value="2">ليل NIGHT</option>
        </select>
      </div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
      <div><label style="font-size:0.72rem;">اليوم (DAY):</label><input type="text" id="srDay" placeholder="الخميس" /></div>
      <div><label style="font-size:0.72rem;">التاريخ (DATE):</label><input type="date" id="srDate" /></div>
      <div><label style="font-size:0.72rem;">السرعة (SPEED):</label><input type="text" id="srSpeed" placeholder="35000" /></div>
    </div>

    <div style="background:#dcfce7; padding:6px; border-radius:8px; margin-bottom:8px;">
      <strong style="font-size:0.75rem; color:#15803d;">بيانات الإصدار (Edition) والتصنيف:</strong>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:4px; margin-top:4px;">
        <input type="text" id="srEdCode" placeholder="كود Code" />
        <input type="text" id="srEdType" placeholder="نوعه Type" />
        <input type="text" id="srEdNo" placeholder="رقمه No." />
        <input type="text" id="srEdSig" placeholder="ملزمة Sig." />
      </div>
      <select id="srClass" style="margin-bottom:0;">
        <option value="بدون تحديد">تصنيف الإصدار: بدون تحديد</option>
        <option value="وقف">وقف</option>
        <option value="تسويق">تسويق</option>
        <option value="حجاج">حجاج</option>
      </select>
    </div>

    <div style="background:#eff6ff; padding:6px; border-radius:8px; margin-bottom:8px;">
      <strong style="font-size:0.75rem; color:#1e3a8a;">الطاقم المعبأ تلقائياً من الجدول (12 خانة):</strong>
      <div id="srCrewPreview" style="font-size:0.73rem; margin-top:4px;"></div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
      <div><label style="font-size:0.72rem;">العدد عند بداية الوردية:</label><input type="number" id="srStart" oninput="calcShiftSigs()" placeholder="0" /></div>
      <div><label style="font-size:0.72rem;">العدد عند نهاية الوردية:</label><input type="number" id="srEnd" oninput="calcShiftSigs()" placeholder="0" /></div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; background:#f8fafc; padding:6px; border-radius:8px; border:1px solid var(--border); margin-bottom:8px; text-align:center;">
      <div><small>الإجمالي المطبوع</small><br><strong id="srTotal" style="color:var(--primary);">0</strong></div>
      <div><small>الملازم التالفة</small><input type="number" id="srWaste" oninput="calcShiftSigs()" placeholder="0" style="text-align:center;margin:2px 0;" /></div>
      <div><small>الملازم السليمة</small><br><strong id="srGood" style="color:var(--green);">0</strong></div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; margin:8px 0 4px;">
      <strong style="font-size:0.76rem;">🟥 جدول الـ 8 ساعات (المس المربع لتلوينه بالأحمر):</strong>
      <span id="srGrandHours" style="font-size:0.76rem; font-weight:800; color:#dc2626;">0:00 / 8:00 ساعات</span>
    </div>

    <div style="overflow-x:auto; border:1.5px solid #0f172a; border-radius:8px; margin-bottom:8px;">
      <table style="border-collapse:collapse; width:max-content; background:var(--card);">
        <thead>
          <tr style="background:#1e3a8a; color:#fff; font-size:0.72rem;">
            <th style="padding:5px; position:sticky; right:0; background:#1e3a8a; z-index:3; border-left:2px solid #0f172a;">البيان / الوقت</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 1</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 2</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 3</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 4</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 5</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 6</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 7</th>
            <th colspan="4" style="border-left:2px solid #fff; padding:4px;">الساعة 8</th>
            <th style="padding:4px;">المجموع</th>
          </tr>
        </thead>
        <tbody>${gridRowsHtml}</tbody>
      </table>
    </div>

    <label style="font-size:0.74rem;font-weight:700;">ملاحظات (REMARKS):</label>
    <textarea id="srRemarks" rows="2" placeholder="اكتب أي ملاحظات للوردية..."></textarea>

    <!-- صندوق الإرسال المقفل للقراءة فقط -->
    <div style="background:#fef3c7; border:1.5px solid #f59e0b; border-radius:10px; padding:8px; margin-bottom:8px;">
      <label style="font-size:0.76rem; font-weight:800; color:#92400e;">🔒 إرسال التقرير كنسخة رسمية غير قابلة للتعديل إلى:</label>
      <select id="srTargetDest" style="margin-top:4px; margin-bottom:6px;">
        <option value="all">📢 الجميع (المسؤول + وحدة التغذية + التقارير اليومية)</option>
        <option value="admin">👑 المسؤول فقط</option>
        <option value="feeder">🔄 وحدة التغذية فقط</option>
        <option value="reports">📝 التقارير اليومية فقط</option>
      </select>
      <button class="submit-btn" style="background:#b45309; margin-bottom:0;" onclick="dispatchLockedShiftReport()">📤 إرسال التقرير الآن (مقفل للقراءة فقط 🔒)</button>
    </div>

    <button class="submit-btn" style="background:#15803d;" onclick="saveAndPrintShiftReport()">🖨️ طباعة / حفظ PDF التقرير الرسمي (A4)</button>
  `;

  document.getElementById("srMachine").value = currentMachine;
  document.getElementById("srShift").value = currentShift;
  document.getElementById("srDate").valueAsDate = new Date();
  autoFillCrew();
}
function dispatchLockedShiftReport() {
  const mIdx = document.getElementById("srMachine").value;
  const sIdx = document.getElementById("srShift").value;
  const mName = machineNames[mIdx];
  const shiftLabels = ["صباح A.M", "مساء P.M", "ليل NIGHT"];
  const dest = document.getElementById("srTargetDest").value;

  const startVal = parseFloat(document.getElementById("srStart")?.value) || 0;
  const endVal = parseFloat(document.getElementById("srEnd")?.value) || 0;
  const wasteVal = parseFloat(document.getElementById("srWaste")?.value) || 0;

  const calcTotal = endVal >= startVal && endVal > 0 ? (endVal - startVal) : (parseFloat(document.getElementById("srTotal")?.innerText) || 0);
  const calcGood = Math.max(0, calcTotal - wasteVal);

  if (document.getElementById("srTotal")) document.getElementById("srTotal").innerText = calcTotal;
  if (document.getElementById("srGood")) document.getElementById("srGood").innerText = calcGood;

  const hours = document.getElementById("srGrandHours").innerText;
  const remarks = document.getElementById("srRemarks").value.trim() || "لا توجد ملاحظات";

  const activeStops = stopReasons.map((st, idx) => {
    const q = srGridState[idx].filter(Boolean).length;
    return q > 0 ? `${st.ar} (${formatQuarters(q)})` : null;
  }).filter(Boolean).join(" | ") || "لم تُسجل توقفات";

  const record = {
    id: Date.now(),
    machine: mName,
    shift: shiftLabels[sIdx],
    dest,
    startCounter: startVal,
    endCounter: endVal,
    total: calcTotal,
    good: calcGood,
    waste: wasteVal,
    hours,
    stops: activeStops,
    remarks,
    date: new Date().toLocaleString("ar-SA"),
    locked: true
  };

  if (!appState.lockedLeaderReports) appState.lockedLeaderReports = [];
  appState.lockedLeaderReports.unshift(record);

  if (dest === "reports" || dest === "all") {
    if (!appState.reports) appState.reports = [];
    appState.reports.unshift({
      machine: `${mName} (${shiftLabels[sIdx]}) 🔒`,
      done: `عداد البداية: ${startVal} | عداد النهاية: ${endVal} | إجمالي المطبوع: ${calcTotal} | السليم: ${calcGood} | ساعات: ${hours} | تفاصيل: ${activeStops}`,
      dropped: `الملازم التالفة: ${wasteVal} | ملاحظات: ${remarks}`,
      date: record.date
    });
  }

  if (typeof applyAllUI === "function") applyAllUI();
  if (typeof saveToCloud === "function") saveToCloud();
  alert(`تم إرسال التقرير بنجاح ✅\nإجمالي المطبوع: ${calcTotal} | الملازم السليمة: ${calcGood} | التالفة: ${wasteVal}`);
}


function renderLockedReportsInTargets() {
  const list = appState.lockedLeaderReports || [];
  const makeHtml = (items) => items.map(r => `
    <div class="item-card" style="border-right:4px solid #b45309; background:#fffbeb; color:#0f172a; user-select:none;">
      <div style="display:flex; justify-content:space-between;">
        <strong>🎛️ تقرير قائد الآلة: ${r.machine} (${r.shift})</strong>
        <span style="background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:4px; font-size:0.68rem; font-weight:bold;">مقفل 🔒</span>
      </div>
      <div style="margin:4px 0;">✅ السليم: <b>${r.good}</b> | ⛔ التالف: <b>${r.waste}</b> | ⏱️ الساعات: <b>${r.hours}</b></div>
      <div style="font-size:0.73rem;">📋 الأوقات: ${r.stops}</div>
      <div style="font-size:0.73rem;">💬 ملاحظات: ${r.remarks}</div>
      <small style="color:#64748b;">${r.date} — نسخة رسمية غير قابلة للتعديل</small>
      ${r.paperSnapshot ? `<button type="button" class="open-paper-btn" data-open-report-id="${r.id}" style="margin-top:6px;width:100%;background:#1e3a8a;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:0.75rem;">📄 فتح الورقة الرسمية (إكمال الخانات الفارغة / طباعة PDF)</button>` : ""}
    </div>`).join("");

  const adminBox = document.getElementById("adminSummaryBox");
  if (adminBox) {
    let holder = document.getElementById("adminLockedFeed");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "adminLockedFeed";
      holder.style.marginBottom = "10px";
      adminBox.parentNode.insertBefore(holder, adminBox.nextSibling);
    }
    const adminItems = list.filter(r => r.dest === "admin" || r.dest === "all");
    const adminHtml = adminItems.length ? `<div style="font-weight:800;font-size:0.78rem;margin:6px 0;">📩 تقارير قادة الآلات الواردة (مقفلة 🔒):</div>` + makeHtml(adminItems) : "";
    if (holder.dataset.renderedHtml !== adminHtml) {
      holder.innerHTML = adminHtml;
      holder.dataset.renderedHtml = adminHtml;
    }
  }

  const feederBox = document.getElementById("feederContainer");
  if (feederBox) {
    let fHolder = document.getElementById("feederLockedFeed");
    if (!fHolder) {
      fHolder = document.createElement("div");
      fHolder.id = "feederLockedFeed";
      fHolder.style.marginTop = "10px";
      feederBox.parentNode.appendChild(fHolder);
    }
    const feederItems = list.filter(r => r.dest === "feeder" || r.dest === "all");
    const feederHtml = feederItems.length ? `<div style="font-weight:800;font-size:0.78rem;margin:6px 0;">📩 تقارير قادة الآلات الواردة (للقراءة فقط 🔒):</div>` + makeHtml(feederItems) : "";
    if (fHolder.dataset.renderedHtml !== feederHtml) {
      fHolder.innerHTML = feederHtml;
      fHolder.dataset.renderedHtml = feederHtml;
    }
  }
}

function getSelectedCrew() {
  const mIdx = document.getElementById("srMachine").value;
  const sIdx = document.getElementById("srShift").value;
  let crew = [];
  roleHeaders.forEach(r => {
    const list = appState.schedule[`m${mIdx}_s${sIdx}_${r.key}`] || [];
    list.forEach(emp => crew.push({ name: emp.name, comp: emp.comp, role: r.title }));
  });
  return crew.slice(0, 12);
}

function autoFillCrew() {
  const crew = getSelectedCrew();
  const box = document.getElementById("srCrewPreview");
  if (!box) return;
  box.innerHTML = crew.length
    ? crew.map((c, i) => `<div>${i + 1}. <b>${c.name}</b> — رقم الكمبيوتر: <code>${c.comp}</code> (${c.role})</div>`).join("")
    : `<span style="color:#b91c1c;">لا يوجد موظفون معيّنون في هذه الآلة وهذه الوردية بعد.</span>`;
}

function calcShiftSigs() {
  const s = parseFloat(document.getElementById("srStart").value) || 0;
  const e = parseFloat(document.getElementById("srEnd").value) || 0;
  const w = parseFloat(document.getElementById("srWaste").value) || 0;
  const total = Math.max(0, e - s);
  const good = Math.max(0, total - w);
  document.getElementById("srTotal").innerText = total.toLocaleString();
  document.getElementById("srGood").innerText = good.toLocaleString();
}

function saveAndPrintShiftReport() {
  const mIdx = document.getElementById("srMachine").value;
  const sIdx = document.getElementById("srShift").value;
  const mName = machineNames[mIdx];
  const shiftLabels = ["صباح A.M", "مساء P.M", "ليل NIGHT"];
  const crew = getSelectedCrew();

  const crewRows = Array.from({ length: 12 }, (_, i) => {
    const emp = crew[i] || { name: "", comp: "" };
    return `<tr>
      <td style="background:#86efac;font-weight:bold;">${i + 1}</td>
      <td>${emp.name}</td>
      <td>${appState.shiftTimes[sIdx] ? appState.shiftTimes[sIdx].split("(")[0] : ""}</td>
      <td>${emp.comp}</td>
    </tr>`;
  }).join("");

  const stopRows = stopReasons.map((st, rIdx) => {
    const qCells = Array.from({ length: 32 }, (_, qIdx) => {
      const qLabel = [15, 30, 45, 60][qIdx % 4];
      const active = srGridState[rIdx][qIdx];
      return `<td style="font-size:5pt; padding:1px; background:${active ? '#dc2626 !important' : '#fff'}; color:${active ? '#fff !important' : '#555'}; border-left:${qIdx % 4 === 3 ? '1.5px solid #000' : '0.5px solid #999'};">${qLabel}</td>`;
    }).join("");
    const rSum = formatQuarters(srGridState[rIdx].filter(Boolean).length);
    return `<tr>
      <td class="st-ar">${st.ar}</td>
      <td class="st-en">${st.en}</td>
      ${qCells}
      <td style="font-weight:bold;">${rSum}</td>
    </tr>`;
  }).join("");

  const area = getPrintArea();
  area.innerHTML = `
    <div style="border:2px solid #000; padding:5px; font-family:Tahoma, sans-serif; direction:rtl;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #15803d; padding-bottom:3px; margin-bottom:3px;">
        <div style="font-size:8.5pt;"><b>دائرة الإنتاج</b><br>وحدة الطباعة</div>
        <div style="text-align:center;"><b style="font-size:11pt; color:#15803d;">مجمع الملك فهد لطباعة المصحف الشريف</b><br><span style="background:#5b9bd5; color:#fff; padding:1px 10px; font-size:8.5pt; font-weight:bold;">تقرير إنتاج الوردية - الطباعة | SHIFT PRODUCTION REPORT - PRINTING</span></div>
        <div style="font-size:8.5pt;"><b>رؤية 2030</b></div>
      </div>

      <table class="sr-top-tbl">
        <tr>
          <td style="background:#a9d08e;width:12%;"><b>اليوم DAY</b></td><td style="width:18%;">${document.getElementById("srDay").value}</td>
          <td style="background:#a9d08e;" colspan="4"><b>الإصدار Edition</b> | تصنيف الإصدار: <b>${document.getElementById("srClass").value}</b></td>
        </tr>
        <tr>
          <td style="background:#a9d08e;"><b>التاريخ DATE</b></td><td>${document.getElementById("srDate").value}</td>
          <td>كود Code: <b>${document.getElementById("srEdCode").value}</b></td>
          <td>نوعه Type: <b>${document.getElementById("srEdType").value}</b></td>
          <td>رقمه No.: <b>${document.getElementById("srEdNo").value}</b></td>
          <td>ملزمة Sig.: <b>${document.getElementById("srEdSig").value}</b></td>
        </tr>
        <tr>
          <td style="background:#a9d08e;"><b>السرعة SPEED</b></td><td>${document.getElementById("srSpeed").value}</td>
          <td style="background:#a9d08e;"><b>الآلة MACHINE</b></td><td><b>${mName}</b></td>
          <td style="background:#a9d08e;"><b>الوردية SHIFT</b></td><td><b>${shiftLabels[sIdx]}</b></td>
        </tr>
      </table>

      <div style="display:grid; grid-template-columns: 1.15fr 0.85fr; gap:4px; margin-top:3px;">
        <table class="sr-crew-tbl">
          <thead>
            <tr style="background:#5b9bd5; color:#fff;">
              <th style="width:10%;">NO</th><th>الاسم NAME</th><th style="width:24%;">الزمن TIME</th><th style="width:22%;">رقم الكمبيوتر COMP.NO</th>
            </tr>
          </thead>
          <tbody>${crewRows}</tbody>
        </table>
        <table class="sr-count-tbl">
          <tr style="background:#a9d08e;"><td><b>العدد عند بداية الوردية</b><br><small>START SHIFT COUNTER</small></td><td style="font-size:10pt;font-weight:bold;">${document.getElementById("srStart").value || 0}</td></tr>
          <tr style="background:#a9d08e;"><td><b>العدد عند نهاية الوردية</b><br><small>END SHIFT COUNTER</small></td><td style="font-size:10pt;font-weight:bold;">${document.getElementById("srEnd").value || 0}</td></tr>
          <tr style="background:#a9d08e;"><td><b>إجمالي عدد الملازم المطبوعة</b><br><small>TOTAL PRINTED SIG</small></td><td style="font-size:10pt;font-weight:bold;">${document.getElementById("srTotal").innerText}</td></tr>
          <tr style="background:#a9d08e;"><td><b>الملازم السليمة</b><br><small>GOOD SIG</small></td><td style="font-size:10pt;font-weight:bold;color:#15803d;">${document.getElementById("srGood").innerText}</td></tr>
          <tr style="background:#f4b084;"><td><b>الملازم التالفة</b><br><small>WASTE SIG</small></td><td style="font-size:10pt;font-weight:bold;color:#b91c1c;">${document.getElementById("srWaste").value || 0}</td></tr>
        </table>
      </div>

      <table class="sr-time-tbl" style="margin-top:3px;">
        <thead>
          <tr style="background:#d9e1f2;">
            <th style="width:13%;">البيان</th><th style="width:13%;">TIME الوقت</th>
            <th colspan="4">1</th><th colspan="4">2</th><th colspan="4">3</th><th colspan="4">4</th>
            <th colspan="4">5</th><th colspan="4">6</th><th colspan="4">7</th><th colspan="4">8</th>
            <th style="width:7%;">المجموع</th>
          </tr>
        </thead>
        <tbody>${stopRows}</tbody>
      </table>

      <div style="border:1px solid #000; margin-top:3px; padding:3px; font-size:8pt;">
        <div style="background:#5b9bd5; color:#fff; padding:1px 6px; font-weight:bold;">ملاحظات REMARKS</div>
        <div style="min-height:20px; padding:3px;">${document.getElementById("srRemarks").value}</div>
      </div>

      <div style="display:flex; justify-content:space-between; margin-top:6px; font-size:8.5pt; font-weight:bold; padding:0 12px;">
        <span>قائد الآلة Operator: ....................</span>
        <span>رئيس القسم Section Head: ....................</span>
        <span>رئيس وحدة الطباعة Printing Unit Manager: ....................</span>
      </div>
    </div>
  `;

  window.print();
}

const srPrintCss = document.createElement("style");
srPrintCss.innerHTML = `
  @media print {
    .sr-top-tbl, .sr-crew-tbl, .sr-count-tbl, .sr-time-tbl { width: 100%; border-collapse: collapse; font-size: 7pt; text-align: center; }
    .sr-top-tbl td, .sr-crew-tbl th, .sr-crew-tbl td, .sr-count-tbl td, .sr-time-tbl th, .sr-time-tbl td { border: 1px solid #000; padding: 1.5px 2px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .st-ar { background: #a9d08e !important; font-weight: bold; text-align: right; }
    .st-en { background: #8ea9db !important; font-weight: bold; text-align: left; }
  }
`;
document.head.appendChild(srPrintCss);
  // === النسخة النهائية المتكاملة: الورقة الرسمية الملوّنة ===
(function initCompleteOfficialReport() {
  const css = document.createElement("style");
  css.textContent = `
    .off-wrap { width: 100%; overflow-x: auto; background: #e2e8f0; padding: 6px; border-radius: 8px; }
    #officialInlinePaper, #officialInlinePaper * {
      box-sizing: border-box !important; font-family: Tahoma, Arial, sans-serif !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
      filter: none !important; border-radius: 0 !important; box-shadow: none !important;
    }
    #officialInlinePaper {
      width: 210mm !important; min-width: 210mm !important; height: 288mm !important;
      margin: 0 auto !important; background: #ffffff !important; color: #111111 !important;
      padding: 4mm 5mm !important; border: 1px solid #333 !important;
      display: flex !important; flex-direction: column !important; justify-content: space-between !important;
      font-size: 9px !important; direction: rtl !important;
    }
    #officialInlinePaper table { width: 100% !important; border-collapse: collapse !important; table-layout: fixed !important; background: #ffffff !important; margin: 0 !important; }
    #officialInlinePaper th, #officialInlinePaper td {
      border: 1px solid #333333 !important; text-align: center !important; vertical-align: middle !important;
      padding: 1px 2px !important; color: #111111 !important; overflow: hidden !important;
    }
    #officialInlinePaper input {
      width: 100% !important; height: 100% !important; min-height: 14px !important;
      border: none !important; background: transparent !important; color: #111111 !important;
      font-weight: bold !important; text-align: center !important; font-size: 8.5px !important;
      padding: 0 2px !important; margin: 0 !important; outline: none !important;
      pointer-events: auto !important; user-select: text !important; -webkit-user-select: text !important;
    }
    #officialInlinePaper input:focus { background: #fef9c3 !important; }
    .c-blue-h { background: #93b0c8 !important; font-weight: bold !important; }
    .c-blue-s { background: #6b93b8 !important; font-weight: bold !important; }
    .c-olive  { background: #95ad74 !important; font-weight: bold !important; }
    .c-grn-l  { background: #c2d6a8 !important; }
    .c-grn-r  { background: #d6e4c3 !important; }
    .c-grn-d  { background: #9eb77e !important; }
    .c-pnk-l  { background: #dfbac8 !important; }
    .c-pnk-r  { background: #e6c6d2 !important; }
    .c-blu-r  { background: #c2d4e3 !important; }
    .c-yel-r  { background: #ece6a8 !important; }
    .c-gry-l  { background: #d9dde0 !important; }
    .c-gry-m  { background: #bfc5ca !important; }
    .c-wht    { background: #ffffff !important; }
    .off-chk  { display: inline-block; width: 11px; height: 11px; border: 1px solid #111 !important; background: #fff !important; line-height: 10px; font-weight: bold; font-size: 9px; margin: 0 2px; }
    #officialInlinePaper td.q-red-on { background-color: #dc2626 !important; background: #dc2626 !important; color: #ffffff !important; }
    @media screen and (max-width: 820px) { #officialInlinePaper { zoom: 0.46; } }
    @media print {
      @page { size: A4 portrait; margin: 0mm !important; }
      html, body { width: 210mm !important; height: 297mm !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; background: #fff !important; }
      body * { visibility: hidden !important; }
      #officialInlinePaper, #officialInlinePaper * { visibility: visible !important; }
      #officialInlinePaper {
        zoom: 1 !important; position: fixed !important; inset: 0 !important;
        width: 210mm !important; height: 296mm !important; margin: 0 !important; padding: 4mm 5mm !important; border: none !important; z-index: 999999 !important;
      }
    }
  `;
  document.head.appendChild(css);

  function mk(tag, cssTxt, txt, cls) {
    const e = document.createElement(tag);
    if (cssTxt) e.style.cssText = cssTxt;
    if (txt !== undefined) e.textContent = txt;
    if (cls) e.className = cls;
    return e;
  }

  window.renderShiftReportForm = function (customHost) {
    const box = customHost || document.getElementById("shiftReportContainer");
    if (!box) return;
    box.innerHTML = "";

    const mIdx = typeof currentMachine !== "undefined" ? currentMachine : 0;
    const sIdx = typeof currentShift !== "undefined" ? currentShift : 0;

    const bar = mk("div", "display:flex; flex-wrap:wrap; gap:6px; background:#1e293b; color:#fff; padding:8px; border-radius:8px; margin-bottom:6px; justify-content:space-between; align-items:center;");
    const selWrap = mk("div", "display:flex; gap:6px;");
    const mSel = mk("select", "padding:5px; border-radius:5px; font-weight:bold; background:#fff; color:#111;"); mSel.id = "srMachine";
    const mList = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
    mList.forEach((n, i) => { const o = mk("option", "", n); o.value = i; mSel.appendChild(o); });

    const sSel = mk("select", "padding:5px; border-radius:5px; font-weight:bold; background:#fff; color:#111;"); sSel.id = "srShift";
    ["صباح A.M", "مساء P.M", "ليل NIGHT"].forEach((n, i) => { const o = mk("option", "", n); o.value = i; sSel.appendChild(o); });
    mSel.value = mIdx; sSel.value = sIdx;
    mSel.onchange = sSel.onchange = () => window.autoFillCrew();
    selWrap.append(mSel, sSel);

    const pBtn = mk("button", "background:#16a34a; color:#fff; border:none; padding:6px 12px; border-radius:5px; font-weight:bold; cursor:pointer;", "🖨️ حفظ PDF (A4)");
    pBtn.type = "button";
    pBtn.onclick = () => window.print();
    bar.append(selWrap, pBtn);
    box.appendChild(bar);

    const wrap = mk("div", "", "", "off-wrap");
    const paper = mk("div"); paper.id = "officialInlinePaper";
    const topPart = mk("div");

    const hdr = mk("div", "display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;");
    const rTitle = mk("div");
    rTitle.append(mk("div", "font-size:15px; font-weight:bold;", "مجمع الملك فهد لطباعة المصحف الشريف"), mk("div", "font-size:9.5px; font-weight:bold;", "دائرة: الإنتاج"));
    const lVis = mk("div", "display:flex; align-items:center; gap:5px; color:#2e5a36; font-weight:bold;");
    lVis.append(mk("div", "font-size:9px;", "رؤية VISION 2030"), mk("div", "width:30px; height:30px; border-radius:50% !important; border:2px dashed #4a7c59; display:flex; align-items:center; justify-content:center; font-size:8px;", "2030"));
    hdr.append(rTitle, lVis);

    const sub = mk("div", "display:flex; justify-content:space-between; border-top:1px solid #444; padding-top:2px; margin-bottom:2px; font-weight:bold;");
    sub.append(mk("span", "", "وحدة: الطباعة"), mk("span", "", "رقم العقد: ...................."));

    const tBar = mk("div", "border:1px solid #333; display:flex; justify-content:space-between; padding:2px 8px; font-size:10.5px; margin-bottom:3px;", "", "c-blue-h");
    const enSpan = mk("span", "", "SHIFT PRODUCTION REPORT - PRINTING"); enSpan.dir = "ltr";
    tBar.append(mk("span", "", "تقرير إنتاج الوردية - الطباعة"), enSpan);
    topPart.append(hdr, sub, tBar);

    const g1 = mk("div", "display:flex; gap:4px; margin-bottom:2px;");
    const edTbl = mk("table", "width:58% !important;");
    const edR1 = mk("tr");
    const thEd1 = mk("th", "height:14px;", "الإصدار Edition", "c-olive"); thEd1.colSpan = 4;
    const thEd2 = mk("th", "", "تصنيف الإصدار Edition Classification", "c-gry-m"); thEd2.colSpan = 4;
    edR1.append(thEd1, thEd2);
    const edR2 = mk("tr", "font-size:7.5px;", "", "c-gry-l");
    ["كود Code", "نوعه Type", "رقمه No.", "ملزمة Sig.", "وقف", "تسويق", "حجاج", "بدون تحديد"].forEach(t => edR2.appendChild(mk("td", "", t)));
    const edR3 = mk("tr");
    ["srEdCode", "srEdType", "srEdNo", "srEdSig", "", "", "", ""].forEach(id => {
      const td = mk("td", "height:18px;", "", "c-wht");
      const inp = mk("input"); if (id) inp.id = id;
      td.appendChild(inp); edR3.appendChild(td);
    });
    edTbl.append(edR1, edR2, edR3);

    const dtTbl = mk("table", "width:42% !important;");
    const dtR1 = mk("tr"); const thYr = mk("th", "height:14px;", "السنة", "c-olive"); thYr.colSpan = 2; dtR1.appendChild(thYr);
    dtTbl.appendChild(dtR1);
    const dtRows = [
      { ar: "اليوم", en: "DAY", id: "srDay", val: new Date().toLocaleDateString("ar-SA", { weekday: "long" }), cls: "c-wht" },
      { ar: "التاريخ", en: "DATE", id: "srDate", val: new Date().toISOString().slice(0, 10), cls: "c-grn-l" },
      { ar: "السرعة", en: "SPEED", id: "srSpeed", val: "", cls: "c-wht" }
    ];
    dtRows.forEach(r => {
      const tr = mk("tr", "", "", r.cls);
      tr.appendChild(mk("td", "width:30%; font-weight:bold; height:16px;", r.ar, r.cls === "c-grn-l" ? "c-grn-l" : "c-gry-l"));
      const wrapTd = mk("td", "", "", r.cls);
      const inner = mk("div", "display:flex; justify-content:space-between; align-items:center;");
      const inp = mk("input", "width:70% !important;"); inp.id = r.id; inp.value = r.val;
      inner.append(inp, mk("span", "font-weight:bold; padding-left:4px;", r.en));
      wrapTd.appendChild(inner); tr.appendChild(wrapTd); dtTbl.appendChild(tr);
    });
    g1.append(edTbl, dtTbl);
    topPart.appendChild(g1);

    const shTbl = mk("table", "margin-bottom:3px !important;");
    const shTr = mk("tr", "font-weight:bold; font-size:8.5px; height:17px;", "", "c-gry-l");
    shTr.appendChild(mk("td", "width:10%;", "الوردية:"));
    ["صباح A.M", "مساء P.M", "ليل NIGHT"].forEach((lbl, idx) => {
      const td = mk("td", "width:16%;");
      const sp = mk("span", "", "", "off-chk"); sp.id = "offChk" + idx;
      td.append(document.createTextNode(lbl + " "), sp);
      shTr.appendChild(td);
    });
    shTr.appendChild(mk("td", "width:14%;", "الآلة :SHIFT"));
    const mTd = mk("td", "width:28%; font-weight:bold;", "", "c-wht");
    const mLbl = mk("span", "color:#1e3a8a;"); mLbl.id = "offMachLbl";
    mTd.append(mLbl, mk("span", "float:left; padding-left:4px;", "MACHINE"));
    shTr.appendChild(mTd);
    shTbl.appendChild(shTr);
    topPart.appendChild(shTbl);

    const g2 = mk("div", "display:flex; gap:4px; margin-bottom:3px;");
    const wTbl = mk("table", "width:58% !important;");
    const wHd = mk("tr", "font-size:8px;", "", "c-blue-s");
    const wCols = [{ t: "NO", w: "8%" }, { t: "الاسم NAME", w: "48%" }, { t: "الزمن TIME", w: "22%" }, { t: "رقم الكمبيوتر COMP.NO", w: "22%" }];
    wCols.forEach(c => wHd.appendChild(mk("th", "width:" + c.w + "; height:18px;", c.t)));
    const wBd = mk("tbody"); wBd.id = "offCrewBody";
    wTbl.append(wHd, wBd);

    const cntCol = mk("div", "width:42%; display:flex; flex-direction:column; gap:2px;");
    const cntList = [
      { ar: "العداد عند بداية الوردية", en: "START SHIFT COUNTER", id: "srStart", cls: "c-grn-l", isInp: true },
      { ar: "العداد عند نهاية الوردية", en: "END SHIFT COUNTER", id: "srEnd", cls: "c-grn-l", isInp: true },
      { ar: "إجمالي عدد الملازم المطبوعة", en: "TOTAL PRINTED SIG", id: "srTotal", cls: "c-grn-l", isInp: false },
      { ar: "الملازم السليمة", en: "GOOD SIG", id: "srGood", cls: "c-grn-l", isInp: false },
      { ar: "الملازم التالفة", en: "WASTE SIG", id: "srWaste", cls: "c-pnk-l", isInp: true }
    ];
    cntList.forEach(c => {
      const b = mk("div", "border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold; font-size:8.5px;", "", c.cls);
      const row1 = mk("div", "display:flex; align-items:center; gap:4px;");
      row1.appendChild(mk("span", "", c.ar));
      if (c.isInp) {
        const inp = mk("input", "width:70px !important; border-bottom:1px solid #333 !important; color:#1e3a8a !important;");
        inp.type = "number"; inp.id = c.id; inp.placeholder = "0";
        inp.oninput = () => window.calcShiftSigs();
        row1.appendChild(inp);
      } else {
        const sp = mk("span", "color:#15803d;", "0"); sp.id = c.id;
        row1.appendChild(sp);
      }
      b.append(row1, mk("div", "font-size:7.5px;", c.en));
      cntCol.appendChild(b);
    });
    g2.append(wTbl, cntCol);
    topPart.appendChild(g2);

    const opTbl = mk("table"); opTbl.id = "officialOpsGrid";
    const opH1 = mk("tr", "font-size:7px;", "", "c-gry-m");
    const thT = mk("th", "width:25%;", "الوقت TIME"); thT.colSpan = 2; opH1.appendChild(thT);
    for (let h = 1; h <= 8; h++) { const th = mk("th", "", String(h)); th.colSpan = 3; opH1.appendChild(th); }
    const thW = mk("th", "width:5.5%;", "التالف"); thW.rowSpan = 2;
    const thM = mk("th", "width:6.5%;", "المجموع"); thM.rowSpan = 2;
    opH1.append(thW, thM);

    const opH2 = mk("tr", "font-size:6.5px;", "", "c-gry-l");
    opH2.appendChild(mk("th", "width:12.5%;", "البيان"), mk("th", "width:12.5%;", "Operation"));
    for (let h = 1; h <= 8; h++) {
      ["15", "30", "45"].forEach(mn => opH2.appendChild(mk("th", "", mn)));
    }
    opTbl.append(opH1, opH2);

    const rowClss = ["c-grn-d", "c-gry-l", "c-blu-r", "c-grn-r", "c-gry-l", "c-grn-r", "c-grn-d", "c-yel-r", "c-grn-d", "c-pnk-r", "c-blue-s", "c-grn-r", "c-gry-l", "c-grn-r", "c-yel-r", "c-grn-r", "c-grn-d"];
    const fullReasons = stopReasons.concat([{ ar: "أخرى", en: "Others" }]).slice(0, 17);
    fullReasons.forEach((st, rIdx) => {
      const cls = rowClss[rIdx] || "c-grn-r";
      const tr = mk("tr");
      tr.append(mk("td", "text-align:right; padding-right:4px; font-weight:bold; font-size:7.5px; height:13.5px;", st.ar, cls), mk("td", "text-align:left; padding-left:4px; font-weight:bold; font-size:7px;", st.en, cls));
      for (let q = 0; q < 24; q++) {
        const td = mk("td", "cursor:pointer; height:13.5px;", "", cls);
        td.onclick = function () {
          this.classList.toggle("q-red-on");
          let cnt = 0;
          for (let c = 2; c <= 25; c++) if (tr.cells[c].classList.contains("q-red-on")) cnt++;
          const sumTd = tr.cells[27];
          if (sumTd) sumTd.textContent = cnt > 0 ? (Math.floor(cnt / 4) + ":" + ((cnt % 4) * 15 || "00")) : "";
        };
        tr.appendChild(td);
      }
      const wTd = mk("td", "", "", cls); wTd.appendChild(mk("input", "font-size:7px;"));
      tr.append(wTd, mk("td", "font-weight:bold; font-size:7.5px;", "", cls));
      opTbl.appendChild(tr);
    });
    const opFt = mk("tr", "font-weight:bold; font-size:8px;", "", "c-gry-m");
    const tdSum = mk("td", "text-align:left; padding-left:10px;", "المجموع"); tdSum.colSpan = 26;
    opFt.append(tdSum, mk("td", "", ""), mk("td", "", ""));
    opTbl.appendChild(opFt);
    topPart.appendChild(opTbl);
    paper.appendChild(topPart);

    const botPart = mk("div");
    botPart.appendChild(mk("div", "border:1px solid #333; border-bottom:none; text-align:center; padding:2px; margin-top:3px; font-size:9.5px;", "ملاحظات REMARKS", "c-blue-h"));
    const remTbl = mk("table");
    const remR1 = mk("tr"); const remTd = mk("td", "height:22px;", "", "c-gry-l");
    const remInp = mk("input", "text-align:right !important; padding:0 6px !important; font-size:8px !important;"); remInp.id = "srRemarks";
    remTd.appendChild(remInp); remR1.appendChild(remTd);
    const remR2 = mk("tr"); remR2.appendChild(mk("td", "height:12px;", "", "c-gry-l"));
    remTbl.append(remR1, remR2);
    botPart.appendChild(remTbl);

    const sigs = mk("div", "display:flex; justify-content:space-between; margin-top:8px; padding:0 15px; font-weight:bold; font-size:10px;");
    sigs.append(mk("div", "", "قائد الآلة   Operator"), mk("div", "", "رئيس القسم   Section Head"), mk("div", "", "رئيس وحدة الطباعة   Printing Unit Manager"));
    botPart.appendChild(sigs);
    paper.appendChild(botPart);
    wrap.appendChild(paper);
    box.appendChild(wrap);

    const lockBox = mk("div", "background:#fef3c7; border:1.5px solid #f59e0b; border-radius:8px; padding:8px; margin-top:8px;");
    const dSel = mk("select", "width:100%; padding:5px; margin-bottom:6px; border-radius:5px; background:#fff; color:#111;"); dSel.id = "srTargetDest";
    const destOpts = [
      { v: "all", t: "📢 الجميع (المسؤول + وحدة التغذية + التقارير اليومية)" },
      { v: "admin", t: "👑 المسؤول فقط" },
      { v: "feeder", t: "🔄 وحدة التغذية فقط" },
      { v: "reports", t: "📝 التقارير اليومية فقط" }
    ];
    destOpts.forEach(opt => {
      const o = mk("option", "", opt.t); o.value = opt.v; dSel.appendChild(o);
    });
    const dBtn = mk("button", "width:100%; background:#b45309; color:#fff; border:none; padding:8px; border-radius:6px; font-weight:bold; cursor:pointer;", "📤 إرسال التقرير الآن (مقفل للقراءة فقط 🔒)");
    dBtn.onclick = () => dispatchLockedShiftReport();
    lockBox.append(dSel, dBtn);
    box.appendChild(lockBox);

    window.autoFillCrew();
  };

  window.autoFillCrew = function () {
    const mIdx = +document.getElementById("srMachine").value;
    const sIdx = +document.getElementById("srShift").value;
    const machines = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
    const lbl = document.getElementById("offMachLbl"); if (lbl) lbl.textContent = machines[mIdx] || "";
    const shiftsArr = new Array(0, 1, 2);
    shiftsArr.forEach(i => { const c = document.getElementById("offChk" + i); if (c) c.textContent = i === sIdx ? "✔" : ""; });

    let crew = new Array();
    if (typeof getCrewListForMachineShift === "function") {
      crew = getCrewListForMachineShift(mIdx, sIdx).filter(w => w.present);
    } else if (typeof appState !== "undefined" && appState.schedule) {
      ["op1", "asst", "daily", "sticker"].forEach(k => {
        const list = appState.schedule["m" + mIdx + "_s" + sIdx + "_" + k] || new Array();
        list.forEach(e => crew.push({ name: e.name, comp: e.comp, hours: "8 ساعات" }));
      });
    }

    const tbody = document.getElementById("offCrewBody");
    if (tbody) {
      tbody.innerHTML = "";
      for (let i = 0; i < 12; i++) {
        const w = crew[i] || { name: "", comp: "", hours: "" };
        const tr = mk("tr");
        tr.appendChild(mk("td", "height:13.5px; font-size:8px;", String(i + 1), "c-olive"));
        [w.name, w.hours || "", w.comp].forEach(val => {
          const td = mk("td", "", "", "c-wht");
          const inp = mk("input", "font-size:8px;"); inp.value = val;
          td.appendChild(inp); tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }
    }
    const rem = document.getElementById("srRemarks");
    if (rem && crew.length) rem.value = "دوام الطاقم: " + crew.map(w => w.name + " (" + (w.hours || "8 ساعات") + ")").join(" - ");
  };

  window.saveAndPrintShiftReport = function () { window.print(); };

  setInterval(function () {
    const lv = document.getElementById("leaderView");
    const lc = document.getElementById("leaderContainer");
    const srView = document.getElementById("shiftReportView");
    const srBox = document.getElementById("shiftReportContainer");

    if (srView && srView.style.display !== "none" && srBox) {
      if (!srView.contains(srBox)) srView.appendChild(srBox);
      if (!document.getElementById("officialInlinePaper")) window.renderShiftReportForm(srBox);
    } else if (lv && lv.style.display !== "none" && lc && srBox) {
      if (!lc.contains(srBox)) {
        lc.appendChild(srBox);
        window.renderShiftReportForm(srBox);
      }
    }
  }, 500);
})();
   // === قفل الخانات المعبأة بعد الإرسال وترك الخانات الفارغة مفتوحة للتعديل ===
(function enableSmartFieldLocking() {
  // 1. حفظ لقطة كاملة للورقة عند الضغط على إرسال
  const origDispatch = window.dispatchLockedShiftReport;
  window.dispatchLockedShiftReport = async function () {
    const paper = document.getElementById("officialInlinePaper");
    let snapshot = null;
    if (paper) {
      const inputsData = Array.from(paper.querySelectorAll("input")).map(inp => ({
        id: inp.id || "",
        val: inp.value.trim()
      }));
      const redCells = Array.from(paper.querySelectorAll("#officialOpsGrid td.q-red-on")).map(td => {
        return td.parentElement.rowIndex + "_" + td.cellIndex;
      });
      snapshot = { inputsData, redCells };
    }

    if (typeof origDispatch === "function") {
      await origDispatch();
    }

    // ربط اللقطة بآخر تقرير مرسل وحفظها في السحابة
    if (snapshot && typeof appState !== "undefined" && Array.isArray(appState.lockedLeaderReports) && appState.lockedLeaderReports[0]) {
      appState.lockedLeaderReports[0].paperSnapshot = snapshot;
      if (typeof saveToCloud === "function") await saveToCloud();
    }
  };

  // 2. دالة فتح التقرير المرسل مع قفل المعبأ وترك الفارغ مفتوحاً
  window.openSentOfficialPaper = function (reportId) {
    const list = (typeof appState !== "undefined" && appState.lockedLeaderReports) ? appState.lockedLeaderReports : new Array();
    const rep = list.find(r => r.id === reportId);
    if (!rep || !rep.paperSnapshot) return alert("لا توجد تفاصيل ورقة محفوظة لهذا التقرير.");

    if (typeof openView === "function") openView("shiftReportView");
    const srBox = document.getElementById("shiftReportContainer");
    if (srBox && typeof window.renderShiftReportForm === "function") {
      window.renderShiftReportForm(srBox);
    }

    setTimeout(() => {
      const paper = document.getElementById("officialInlinePaper");
      if (!paper) return;

      // استعادة النصوص وقفل المعبأ فقط
      const allInputs = Array.from(paper.querySelectorAll("input"));
      rep.paperSnapshot.inputsData.forEach((item, idx) => {
        const inp = allInputs[idx];
        if (!inp) return;
        if (item.val !== "") {
          inp.value = item.val;
          inp.readOnly = true;
          inp.style.backgroundColor = "#f1f5f9";
          inp.style.color = "#0f172a";
          inp.title = "مقفل من قائد الآلة 🔒";
        } else {
          // الخانة فارغة -> تبقى مفتوحة للتعديل
          inp.value = "";
          inp.readOnly = false;
        }
      });

      // استعادة المربعات الحمراء وقفل الجدول المحدد
      const grid = document.getElementById("officialOpsGrid");
      if (grid && Array.isArray(rep.paperSnapshot.redCells)) {
        rep.paperSnapshot.redCells.forEach(coord => {
          const parts = coord.split("_");
          const r = +parts[0];
          const c = +parts[1];
          if (grid.rows[r] && grid.rows[r].cells[c]) {
            grid.rows[r].cells[c].classList.add("q-red-on");
          }
        });
        // تحديث مجاميع الصفوف وقفل المربعات المعبأة فقط
        Array.from(grid.tBodies[0].rows).forEach(tr => {
          const cnt = tr.querySelectorAll("td.q-red-on").length;
          if (cnt > 0 && tr.cells[27]) {
            tr.cells[27].textContent = Math.floor(cnt / 4) + ":" + ((cnt % 4) * 15 || "00");
          }
          for (let c = 2; c <= 25; c++) {
            if (tr.cells[c] && tr.cells[c].classList.contains("q-red-on")) {
              tr.cells[c].onclick = null; // منع إلغاء المربعات المعتمدة
            }
          }
        });
      }

      if (typeof window.calcShiftSigs === "function") window.calcShiftSigs();
    }, 150);
  };

  // 3. زر إكمال الورقة جزء ثابت من البطاقة ويتم تحديثه فقط عند تغيير البيانات
})();
// === تفعيل زر الحفظ والإرسال الفوري في الأعلى والأسفل ===
(function fixSaveAndSendButtons() {
  async function executeSaveAndSend() {
    const mEl = document.getElementById("srMachine");
    const sEl = document.getElementById("srShift");
    const destEl = document.getElementById("srTargetDest");
    if (!mEl || !sEl) return alert("يرجى فتح التقرير أولاً");

    const mIdx = +mEl.value;
    const sIdx = +sEl.value;
    const machines = typeof machineNames !== "undefined" ? machineNames : new Array("آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان");
    const mName = machines[mIdx] || "آلة غير محددة";
    const shiftLabels = new Array("صباح A.M", "مساء P.M", "ليل NIGHT");
    const dest = destEl ? destEl.value : "all";

    const total = document.getElementById("srTotal") ? document.getElementById("srTotal").textContent : "0";
    const good = document.getElementById("srGood") ? document.getElementById("srGood").textContent : "0";
    const waste = document.getElementById("srWaste") ? (document.getElementById("srWaste").value || "0") : "0";
    const remarks = document.getElementById("srRemarks") && document.getElementById("srRemarks").value.trim()
      ? document.getElementById("srRemarks").value.trim()
      : "لا توجد ملاحظات";

    let totalQuarters = 0;
    const stopsList = new Array();
    const gridTbl = document.getElementById("officialOpsGrid");
    if (gridTbl && gridTbl.tBodies[0]) {
      Array.from(gridTbl.tBodies[0].rows).forEach(tr => {
        const qCount = tr.querySelectorAll("td.q-red-on").length;
        if (qCount > 0) {
          totalQuarters += qCount;
          const opName = tr.cells[0] ? tr.cells[0].textContent.trim() : "";
          const h = Math.floor(qCount / 4);
          const m = (qCount % 4) * 15;
          stopsList.push(opName + " (" + h + ":" + (m === 0 ? "00" : m) + ")");
        }
      });
    }

    const th = Math.floor(totalQuarters / 4);
    const tm = (totalQuarters % 4) * 15;
    const hoursText = th + ":" + (tm === 0 ? "00" : tm) + " ساعات";
    const activeStops = stopsList.length > 0 ? stopsList.join(" | ") : "لم تُسجل أوقات";

    // التقاط صورة للخانات المعبأة والمربعات الحمراء لقفلها عند المستلم
    const paper = document.getElementById("officialInlinePaper");
    let snapshot = null;
    if (paper) {
      const inputsData = Array.from(paper.querySelectorAll("input")).map(inp => ({
        id: inp.id || "",
        val: inp.value.trim()
      }));
      const redCells = Array.from(paper.querySelectorAll("#officialOpsGrid td.q-red-on")).map(td => {
        return td.parentElement.rowIndex + "_" + td.cellIndex;
      });
      snapshot = { inputsData, redCells };
    }

    if (typeof appState === "undefined") {
      window.appState = {};
    }
    if (!Array.isArray(appState.lockedLeaderReports)) appState.lockedLeaderReports = new Array();
    if (!Array.isArray(appState.reports)) appState.reports = new Array();

    const nowStr = new Date().toLocaleString("ar-SA");
    const record = {
      id: Date.now(),
      machine: mName,
      shift: shiftLabels[sIdx],
      dest: dest,
      total: total,
      good: good,
      waste: waste,
      hours: hoursText,
      stops: activeStops,
      remarks: remarks,
      date: nowStr,
      locked: true,
      paperSnapshot: snapshot
    };

    appState.lockedLeaderReports.unshift(record);

    if (dest === "reports" || dest === "all") {
      appState.reports.unshift({
        machine: mName + " (" + shiftLabels[sIdx] + ") 🔒",
        done: "إنتاج سليم: " + good + " | إجمالي: " + total + " | ساعات: " + hoursText + " | تفاصيل: " + activeStops,
        dropped: "تالف: " + waste + " | ملاحظات: " + remarks,
        date: nowStr
      });
    }

    if (typeof renderReports === "function") renderReports();
    if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
    if (typeof applyAllUI === "function") applyAllUI();
    if (typeof saveToCloud === "function") await saveToCloud();

    alert("✅ تم حفظ وإرسال التقرير بنجاح إلى المسؤول ووحدة التغذية والتقارير اليومية!");
  }

  // ربط جميع أزرار الإرسال والحفظ وإضافة زر حفظ واضح في الأعلى
  setInterval(function () {
    // 1. ربط الزر البرتقالي السفلي
    const btns = Array.from(document.querySelectorAll("button"));
    btns.forEach(b => {
      if (b.textContent.includes("إرسال التقرير الآن") && !b.dataset.fixedSave) {
        b.dataset.fixedSave = "1";
        b.onclick = (e) => { e.preventDefault(); executeSaveAndSend(); };
      }
    });

    // 2. إضافة زر "💾 حفظ وإرسال" في الشريط العلوي بجانب زر الطباعة PDF
    const srBox = document.getElementById("shiftReportContainer");
    if (srBox && srBox.firstElementChild && !document.getElementById("topSaveReportBtn")) {
      const saveTopBtn = document.createElement("button");
      saveTopBtn.id = "topSaveReportBtn";
      saveTopBtn.type = "button";
      saveTopBtn.textContent = "💾 حفظ وإرسال";
      saveTopBtn.style.cssText = "background:#2563eb; color:#fff; border:none; padding:6px 12px; border-radius:5px; font-weight:bold; cursor:pointer;";
      saveTopBtn.onclick = (e) => { e.preventDefault(); executeSaveAndSend(); };
      srBox.firstElementChild.appendChild(saveTopBtn);
    }
  }, 600);
})();
// === ضمان بقاء الورقة الرسمية ظاهرة وواضحة حتى عند تفعيل الوضع الليلي ===
(function keepPaperVisibleInDarkMode() {
  const darkFix = document.createElement("style");
  darkFix.textContent = `
    body.dark-mode #officialInlinePaper,
    body.dark #officialInlinePaper,
    [data-theme="dark"] #officialInlinePaper,
    #officialInlinePaper {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      background: #ffffff !important;
      background-color: #ffffff !important;
      color: #111111 !important;
      filter: none !important;
    }
    body.dark-mode .off-wrap,
    body.dark .off-wrap,
    [data-theme="dark"] .off-wrap {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      background: #334155 !important;
    }
  `;
  document.head.appendChild(darkFix);

  // إعادة رسم الورقة تلقائياً إذا قام الوضع الليلي بمسح الحاوية عند التبديل
  setInterval(function () {
    const lv = document.getElementById("leaderView");
    const lc = document.getElementById("leaderContainer");
    const srView = document.getElementById("shiftReportView");
    const srBox = document.getElementById("shiftReportContainer");

    const isLeaderOpen = lv && lv.style.display !== "none" && lc;
    const isReportOpen = srView && srView.style.display !== "none";

    if ((isLeaderOpen || isReportOpen) && srBox && !document.getElementById("officialInlinePaper")) {
      if (isLeaderOpen && !lc.contains(srBox)) lc.appendChild(srBox);
      if (isReportOpen && !srView.contains(srBox)) srView.appendChild(srBox);
      if (typeof window.renderShiftReportForm === "function") {
        window.renderShiftReportForm(srBox);
      }
    }
  }, 500);
})();
// === تغيير نص زر "معاينة التقرير" في شاشة قائد الآلة إلى "تقرير الوردية" ===
setInterval(function () {
  document.querySelectorAll("button").forEach(btn => {
    if (btn.textContent.includes("معاينة التقرير") || btn.textContent.includes("معاينة الورقة")) {
      btn.textContent = "📄 تقرير الوردية";
    }
  });
}, 500);
window.calcShiftSigs = function () {
  const paper = document.getElementById("officialInlinePaper");
  const startInp = paper ? paper.querySelector("#srStart") : document.getElementById("srStart");
  const endInp = paper ? paper.querySelector("#srEnd") : document.getElementById("srEnd");
  const wasteInp = paper ? paper.querySelector("#srWaste") : document.getElementById("srWaste");

  const startVal = parseFloat(startInp?.value) || 0;
  const endVal = parseFloat(endInp?.value) || 0;
  const wasteVal = parseFloat(wasteInp?.value) || 0;

  const total = (endVal >= startVal && endVal > 0) ? (endVal - startVal) : 0;
  const good = Math.max(0, total - wasteVal);

  document.querySelectorAll("#srStart").forEach(el => { if (el !== startInp) el.value = startVal; });
  document.querySelectorAll("#srEnd").forEach(el => { if (el !== endInp) el.value = endVal; });
  document.querySelectorAll("#srWaste").forEach(el => { if (el !== wasteInp) el.value = wasteVal; });
  document.querySelectorAll("#srTotal").forEach(el => { el.innerText = total; });
  document.querySelectorAll("#srGood").forEach(el => { el.innerText = good; });
};

setInterval(function () {
  const paper = document.getElementById("officialInlinePaper");
  if (!paper) return;
  const s = parseFloat(paper.querySelector("#srStart")?.value) || 0;
  const e = parseFloat(paper.querySelector("#srEnd")?.value) || 0;
  const w = parseFloat(paper.querySelector("#srWaste")?.value) || 0;
  if (e >= s && e > 0) {
    const tot = e - s;
    const gd = Math.max(0, tot - w);
    const tEl = paper.querySelector("#srTotal");
    const gEl = paper.querySelector("#srGood");
    if (tEl && tEl.innerText !== String(tot)) tEl.innerText = tot;
    if (gEl && gEl.innerText !== String(gd)) gEl.innerText = gd;
  }
}, 500);
// تلوين نصوص وأرقام مربعات العدادات باللون الأحمر الغامق الواضح في الوضع الليلي
const counterRedStyle = document.createElement("style");
counterRedStyle.textContent = `
  body.dark-theme #officialInlinePaper .c-grn-l span,
  body.dark-theme #officialInlinePaper .c-pnk-l span,
  body.dark-theme #officialInlinePaper .c-grn-l input,
  body.dark-theme #officialInlinePaper .c-pnk-l input {
    color: #991b1b !important;
    font-weight: 900 !important;
  }
`;
document.head.appendChild(counterRedStyle);

// الإبقاء على زر فتح الورقة الرسمية الكاملة ثابتاً للمسؤول دون وميض أو ثقل في السحابة
const keepOneCleanBtnCss = document.createElement("style")
keepOneCleanBtnCss.textContent = `
  .full-sheet-open-btn { display: none !important; }
`;
document.head.appendChild(keepOneCleanBtnCss);

const origSaveCloudTrim = window.saveToCloud;
if (typeof origSaveCloudTrim === "function") {
  window.saveToCloud = async function () {
    if (typeof appState !== "undefined" && Array.isArray(appState.lockedLeaderReports)) {
      appState.lockedLeaderReports = appState.lockedLeaderReports.slice(0, 6);
    }
    return await origSaveCloudTrim.apply(this, arguments);
  };
}

document.addEventListener("click", (e) => {
  const btn = e.target && e.target.closest("button");
  if (btn && btn.textContent && btn.textContent.includes("المسؤول")) {
    setTimeout(() => {
      if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
    }, 120);
  }
  if (btn && btn.dataset.openReportId) {
    e.stopPropagation();
    if (typeof window.openSentOfficialPaper === "function") {
      window.openSentOfficialPaper(Number(btn.dataset.openReportId));
    }
  }
});

if (typeof renderLockedReportsInTargets === "function") {
  renderLockedReportsInTargets();
}
  // === دفتر الورديات وتقليب الصفحات في دائرة الإنتاج ===
let fbCurrentPage = 1; // 1 = تقرير الإنتاج | 2 = التحضير | 3 = أوراق وحدة التغذية وقائد الآلة
let fbAttendanceState = {};

function getFbMachineAndShift() {
  const mSel = document.getElementById("srMachine");
  const sSel = document.getElementById("srShift");
  const mIdx = mSel ? Number(mSel.value) : 0;
  const sIdx = sSel ? Number(sSel.value) : 0;
  const mNames = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const sNames = ["الصباح", "المساء", "الليل"];
  return {
    mIdx,
    sIdx,
    mName: mNames[mIdx] || "آلة كومباكتا 1",
    sName: sNames[sIdx] || "الصباح"
  };
}

function selectFlipbookShift(shiftIdx) {
  const sSel = document.getElementById("srShift");
  if (sSel) {
    sSel.value = String(shiftIdx);
    if (typeof autoFillCrew === "function") autoFillCrew();
  }
  fbCurrentPage = 1;
  renderFlipbookUI(true);
}

function turnFlipbookPage(delta) {
  const next = fbCurrentPage + delta;
  if (next < 1 || next > 3) return;
  fbCurrentPage = next;
  renderFlipbookUI(true);
}

function renderFlipbookUI(animateTurn) {
  const box = document.getElementById("shiftReportContainer");
  if (!box) return;

  let toolbar = document.getElementById("flipbookToolbarHost");
  if (!toolbar) {
    toolbar = document.createElement("div");
    toolbar.id = "flipbookToolbarHost";
    box.insertBefore(toolbar, box.firstChild);
  }

  let page1 = document.getElementById("fbPage1Host");
  if (!page1) {
    page1 = document.createElement("div");
    page1.id = "fbPage1Host";
    const children = Array.from(box.children).filter(
      el => el.id !== "flipbookToolbarHost" && el.id !== "fbExtraPagesHost"
    );
    children.forEach(ch => page1.appendChild(ch));
    box.appendChild(page1);
  }

  let extraHost = document.getElementById("fbExtraPagesHost");
  if (!extraHost) {
    extraHost = document.createElement("div");
    extraHost.id = "fbExtraPagesHost";
    box.appendChild(extraHost);
  }

  const { mIdx, sIdx, mName, sName } = getFbMachineAndShift();
  const pageTitles = [
    "",
    "📄 صفحة 1 / 3 : تقرير إنتاج الوردية",
    "👥 صفحة 2 / 3 : تحضير طاقم الوردية",
    "📋 صفحة 3 / 3 : أوراق وحدة التغذية وقائد الآلة"
  ];

  toolbar.innerHTML = `
    <div class="flipbook-toolbar">
      <div class="flipbook-shift-pills">
        <button type="button" class="fb-pill ${sIdx === 0 ? "active" : ""}" onclick="selectFlipbookShift(0)">☀️ دفتر الصباح</button>
        <button type="button" class="fb-pill ${sIdx === 1 ? "active" : ""}" onclick="selectFlipbookShift(1)">🌆 دفتر المساء</button>
        <button type="button" class="fb-pill ${sIdx === 2 ? "active" : ""}" onclick="selectFlipbookShift(2)">🌙 دفتر الليل</button>
      </div>
      <div class="flipbook-nav-row">
        <button type="button" class="fb-nav-btn" onclick="turnFlipbookPage(-1)" ${fbCurrentPage === 1 ? "disabled" : ""}>▶ السابقة</button>
        <div class="fb-page-indicator">
          <div>${pageTitles[fbCurrentPage]}</div>
          <small style="color:#cbd5e1;">${mName} — وردية ${sName}</small>
        </div>
        <button type="button" class="fb-nav-btn" onclick="turnFlipbookPage(1)" ${fbCurrentPage === 3 ? "disabled" : ""}>التالية ◀</button>
      </div>
    </div>
  `;

  if (fbCurrentPage === 1) {
    page1.style.display = "block";
    extraHost.style.display = "none";
    if (animateTurn) {
      page1.classList.remove("flipbook-page-anim");
      void page1.offsetWidth;
      page1.classList.add("flipbook-page-anim");
    }
  } else {
    page1.style.display = "none";
    extraHost.style.display = "block";
    if (animateTurn) {
      extraHost.classList.remove("flipbook-page-anim");
      void extraHost.offsetWidth;
      extraHost.classList.add("flipbook-page-anim");
    }
    if (fbCurrentPage === 2) renderFlipbookAttendancePage(extraHost, mIdx, sIdx, mName, sName);
    if (fbCurrentPage === 3) renderFlipbookFeederCardsPage(extraHost, mName, sName);
  }
}
function renderFlipbookAttendancePage(host, mIdx, sIdx, mName, sName) {
  const roles = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders))
    ? roleHeaders
    : [
        { key: "op_first", title: "مشغل آلة أول" },
        { key: "op_machine", title: "مشغل آلة" },
        { key: "tech_assist", title: "مساعد فني" },
        { key: "sticker", title: "عامل ستيكر" },
        { key: "daily", title: "عامل يومي" }
      ];

  const crewList = [];
  if (typeof appState !== "undefined" && appState.schedule) {
    roles.forEach(r => {
      const list = appState.schedule[`m${mIdx}_s${sIdx}_${r.key}`] || [];
      list.forEach((emp, i) => {
        const uid = `m${mIdx}_s${sIdx}_${r.key}_${i}`;
        if (!fbAttendanceState[uid]) fbAttendanceState[uid] = "حاضر ✅";
        crewList.push({
          uid,
          name: emp.name || "—",
          comp: emp.comp || "—",
          role: r.title,
          status: fbAttendanceState[uid]
        });
      });
    });
  }

  host.innerHTML = `
    <div class="item-card" style="border-right:4px solid #16a34a;">
      <h3 style="margin:0 0 8px; color:#15803d;">👥 كشف التحضير — ${mName} (وردية ${sName})</h3>
      <p style="font-size:0.78rem; color:var(--muted); margin-bottom:10px;">
        يتم جلب الأسماء تلقائياً من جدول الورديات؛ اضغط على حالة الموظف لتغييرها ثم احفظ التحضير.
      </p>
      ${crewList.length === 0
        ? `<div class="item-card" style="background:#fef2f2; color:#b91c1c;">⚠️ لا يوجد موظفون مجدولون في جدول (${mName} - ${sName}) حالياً.</div>`
        : crewList.map((emp, idx) => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:8px; border:1px solid var(--border); border-radius:8px; margin-bottom:6px; background:var(--card);">
              <div>
                <strong>${idx + 1}. ${emp.name}</strong> <small style="color:var(--muted);">(${emp.comp})</small><br>
                <small style="color:#1e3a8a; font-weight:700;">${emp.role}</small>
              </div>
              <button type="button" onclick="cycleFbAttendanceStatus('${emp.uid}')"
                style="border:none; border-radius:8px; padding:6px 10px; font-weight:800; font-size:0.78rem; cursor:pointer;
                background:${emp.status.includes('حاضر') ? '#15803d' : (emp.status.includes('متأخر') ? '#d97706' : '#dc2626')}; color:#fff;">
                ${emp.status}
              </button>
            </div>
          `).join("")
      }
      ${crewList.length > 0 ? `
        <button type="button" class="submit-btn" style="background:#15803d; margin-top:8px;" onclick="saveFlipbookAttendance('${mName}', '${sName}')">
          💾 حفظ كشف التحضير للوردية في السحابة
        </button>` : ""}
    </div>
  `;
}

function cycleFbAttendanceStatus(uid) {
  const order = ["حاضر ✅", "متأخر ⏰", "غائب ❌"];
  const cur = fbAttendanceState[uid] || order[0];
  fbAttendanceState[uid] = order[(order.indexOf(cur) + 1) % order.length];
  renderFlipbookUI(false);
}

async function saveFlipbookAttendance(mName, sName) {
  if (typeof appState === "undefined") return;
  if (!Array.isArray(appState.shiftAttendanceLogs)) appState.shiftAttendanceLogs = [];
  appState.shiftAttendanceLogs.unshift({
    id: Date.now(),
    machine: mName,
    shift: sName,
    date: new Date().toLocaleString("ar-SA"),
    records: { ...fbAttendanceState }
  });
  if (typeof saveToCloud === "function") {
    await saveToCloud();
    alert(`✅ تم حفظ تحضير (${mName} - وردية ${sName}) بنجاح!`);
  }
}

function renderFlipbookFeederCardsPage(host, mName, sName) {
  const prodCards = Array.isArray(appState?.productionDeptCards) ? appState.productionDeptCards : [];
  const leaderCards = Array.isArray(appState?.leaderInbox) ? appState.leaderInbox : [];
  const allCards = [...prodCards, ...leaderCards].filter(
    (item, index, self) => index === self.findIndex(t => t.id === item.id)
  );

  host.innerHTML = `
    <div class="item-card" style="border-right:4px solid #1e3a8a;">
      <h3 style="margin:0 0 8px; color:#1e3a8a;">📋 أوراق وحدة التغذية والإنتاج المجمّعة (${allCards.length})</h3>
      <div id="fbCardPreviewHost"></div>
      ${allCards.length === 0
        ? `<div class="item-card">لا توجد أوراق مرسلة من وحدة التغذية أو قائد الآلة حالياً.</div>`
        : allCards.map(c => `
            <div class="item-card" style="border-right:4px solid #16a34a; margin-bottom:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>${c.title || "ورقة إنتاج"}</strong>
                <small style="color:var(--muted);">${c.timestamp || c.date || ""}</small>
              </div>
              <div style="font-size:0.8rem; margin:4px 0;">الآلة: <b>${c.machine || mName}</b> | التاريخ: <b>${c.date || "—"}</b></div>
              <button type="button" class="submit-btn" style="background:#1e3a8a; margin-top:4px; padding:7px; font-size:0.8rem;"
                onclick="previewFeederCardInFlipbook(${c.id})">
                👁️ فتح وعرض الورقة كاملة داخل الدفتر
              </button>
            </div>
          `).join("")
      }
    </div>
  `;
}

function previewFeederCardInFlipbook(cardId) {
  const all = [
    ...(appState?.productionDeptCards || []),
    ...(appState?.leaderInbox || []),
    ...(appState?.feederCards || [])
  ];
  const rec = all.find(x => x.id === cardId);
  const previewHost = document.getElementById("fbCardPreviewHost");
  if (!rec || !previewHost) return;

  previewHost.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "margin-bottom:10px; padding:8px; border:1.5px solid #1e3a8a; border-radius:8px; background:var(--bg);";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "del-btn";
  closeBtn.style.cssText = "margin-bottom:6px; padding:5px 10px;";
  closeBtn.textContent = "✖ إغلاق المعاينة";
  closeBtn.onclick = () => { previewHost.innerHTML = ""; };
  wrap.appendChild(closeBtn);

  const inner = document.createElement("div");
  inner.id = "fbCardRenderInner";
  wrap.appendChild(inner);
  previewHost.appendChild(wrap);

  if (rec.shiftMatData && typeof renderShiftMatSheetSection === "function") {
    shiftMatDraft = JSON.parse(JSON.stringify(rec.shiftMatData));
    renderShiftMatSheetSection(inner, false);
  } else if (rec.cardData && typeof renderReelsSheetSection === "function") {
    reelsDraft = JSON.parse(JSON.stringify(rec.cardData));
    renderReelsSheetSection(inner);
  } else {
    inner.innerHTML = `<pre style="white-space:pre-wrap; font-size:0.75rem;">${JSON.stringify(rec, null, 2)}</pre>`;
  }
}

const _origRenderShiftReportForm = window.renderShiftReportForm;
if (typeof _origRenderShiftReportForm === "function") {
  window.renderShiftReportForm = function () {
    _origRenderShiftReportForm.apply(this, arguments);
    fbCurrentPage = 1;
    renderFlipbookUI(false);
  };
}

setInterval(function () {
  const view = document.getElementById("shiftReportView");
  const box = document.getElementById("shiftReportContainer");
  if (view && view.classList.contains("active") && box && !document.getElementById("flipbookToolbarHost")) {
    renderFlipbookUI(false);
  }
}, 500);
 // === زر الحذف في دائرة الإنتاج — مخصص للمسؤول فقط ===
function isProdDeptAdmin() {
  if (typeof isAdmin !== "undefined" && isAdmin === true) {
    if (typeof adminSessionVerified !== "undefined") return adminSessionVerified === true;
    return true;
  }
  const roleTxt = document.getElementById("roleBtn")?.textContent || "";
  return roleTxt.includes("مسؤول") && roleTxt.includes("✅");
}

async function deleteProdDeptRecordByAdmin(recordId) {
  if (!isProdDeptAdmin()) {
    return alert("⛔ غير مصرح لك بالحذف؛ هذه الصلاحية للمسؤول فقط.");
  }
  if (!confirm("👑 بصفتك المسؤول: هل أنت متأكد من حذف هذا التقرير/البطاقة من دائرة الإنتاج نهائياً؟")) {
    return;
  }

  let deletedTitle = "تقرير في دائرة الإنتاج";
  const arraysToClean = ["productionDeptCards", "shiftAttendanceLogs", "feederCards", "leaderInbox"];

  if (typeof appState !== "undefined") {
    arraysToClean.forEach(arrName => {
      if (Array.isArray(appState[arrName])) {
        const found = appState[arrName].find(x => String(x.id) === String(recordId));
        if (found && found.title) deletedTitle = found.title;
        appState[arrName] = appState[arrName].filter(x => String(x.id) !== String(recordId));
      }
    });
  }

  if (typeof recordActivityLog === "function") {
    recordActivityLog("delete", `قام المسؤول بحذف (${deletedTitle}) من دائرة الإنتاج`);
  }

  const previewHost = document.getElementById("fbCardPreviewHost");
  if (previewHost) previewHost.innerHTML = "";

  if (typeof renderProdDeptReceivedHub === "function") renderProdDeptReceivedHub();
  if (typeof renderFlipbookUI === "function") renderFlipbookUI(false);
  if (typeof saveToCloud === "function") await saveToCloud();

  alert("✅ تم حذف التقرير من دائرة الإنتاج وتحديث السحابة بنجاح.");
}

function injectAdminDeleteButtonsInProdDept() {
  const view = document.getElementById("shiftReportView");
  if (!view || !view.classList.contains("active")) return;

  // إزالة أزرار الحذف فوراً إذا خرج المسؤول وتحول الحساب إلى موظف
  if (!isProdDeptAdmin()) {
    view.querySelectorAll(".admin-only-prod-del").forEach(btn => btn.remove());
    return;
  }

  // إضافة زر الحذف للمسؤول بجانب كل بطاقة أو تقرير في دائرة الإنتاج
  view.querySelectorAll("button[onclick*='previewFeederCard']").forEach(openBtn => {
    const card = openBtn.parentElement;
    if (!card || card.querySelector(".admin-only-prod-del")) return;

    const match = (openBtn.getAttribute("onclick") || "").match(/\(([^)]+)\)/);
    if (!match) return;
    const recId = match[1].replace(/['"]/g, "");

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "del-btn fb-view-only-btn admin-only-prod-del";
    delBtn.textContent = "🗑️ حذف التقرير (للمسؤول فقط)";
    delBtn.style.cssText = "width:100%; margin-top:5px; padding:6px; font-size:0.78rem; font-weight:bold;";
    delBtn.onclick = () => deleteProdDeptRecordByAdmin(recId);

    card.appendChild(delBtn);
  });
}

setInterval(function () {
  const view = document.getElementById("shiftReportView");
  if (view && view.classList.contains("active")) {
    injectAdminDeleteButtonsInProdDept();
  }
}, 500);
// === عرض منسق وأنيق لجميع البطاقات والتقارير داخل دائرة الإنتاج (بدلاً من الكود الخام) ===
function renderFormattedCardInsideProdDept(cardId) {
  const all = [
    ...(appState?.productionDeptCards || []),
    ...(appState?.feederCards || []),
    ...(appState?.leaderInbox || [])
  ];
  const rec = all.find(x => String(x.id) === String(cardId));
  const previewHost = document.getElementById("fbCardPreviewHost");
  if (!rec || !previewHost) return;

  previewHost.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "margin-bottom:10px; padding:10px; border:1.5px solid #1e3a8a; border-radius:8px; background:#ffffff; color:#0f172a; direction:rtl;";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "del-btn fb-view-only-btn";
  closeBtn.style.cssText = "margin-bottom:8px; padding:5px 12px;";
  closeBtn.textContent = "✖ إغلاق المعاينة";
  closeBtn.onclick = () => { previewHost.innerHTML = ""; };
  wrap.appendChild(closeBtn);

  const inner = document.createElement("div");
  wrap.appendChild(inner);
  previewHost.appendChild(wrap);

  if (rec.shiftMatData && typeof renderShiftMatSheetSection === "function") {
    shiftMatDraft = JSON.parse(JSON.stringify(rec.shiftMatData));
    renderShiftMatSheetSection(inner, false);
  } else if (rec.cardData && typeof renderReelsSheetSection === "function") {
    reelsDraft = JSON.parse(JSON.stringify(rec.cardData));
    renderReelsSheetSection(inner);
  } else if (rec.rawProData) {
    const p = rec.rawProData;
    const workersHtml = Array.isArray(p.workers) && p.workers.length > 0
      ? p.workers.map((w, i) => `<div>${i + 1}. <b>${w.name}</b> (${w.comp || "—"}) — ${w.role || ""} (${w.hours || "8 ساعات"})</div>`).join("")
      : "<div>لا يوجد طاقم مسجل</div>";

    inner.innerHTML = `
      <div style="border:1.5px solid #1e3a8a; border-radius:8px; overflow:hidden; font-size:0.82rem;">
        <div style="background:#1e3a8a; color:#fff; padding:8px; font-weight:bold; text-align:center;">
          📊 ${rec.title || "تقرير إنتاج قائد الآلة"} (للقراءة فقط 🔒)
        </div>
        <div style="padding:8px; line-height:1.8;">
          <div><b>الآلة:</b> ${p.machineName || rec.machine || "—"} | <b>الوردية:</b> ${p.shiftName || "—"}</div>
          <div><b>اليوم والتاريخ:</b> ${p.dayName || ""} (${p.date || rec.date || "—"})</div>
          <div><b>الملزمة / الإصدار:</b> ${p.sig || "—"}</div>
          <hr style="border:0; border-top:1px solid #cbd5e1; margin:6px 0;">
          <div><b>العداد:</b> من <span style="color:#1d4ed8; font-weight:bold;">${p.start ?? 0}</span> إلى <span style="color:#1d4ed8; font-weight:bold;">${p.end ?? 0}</span></div>
          <div><b>الإجمالي المطبوع:</b> ${p.total ?? 0} | <b style="color:#15803d;">السليم:</b> ${p.good ?? 0} | <b style="color:#dc2626;">التالف:</b> ${p.waste ?? 0}</div>
          <hr style="border:0; border-top:1px solid #cbd5e1; margin:6px 0;">
          <div><b>👥 طاقم العمل الحاضر:</b>${workersHtml}</div>
          <div style="margin-top:6px; background:#f8fafc; padding:6px; border-radius:6px;"><b>📝 الملاحظات:</b> ${p.remarks || "—"}</div>
        </div>
      </div>
    `;
  } else {
    inner.innerHTML = `
      <div style="border:1.5px solid #0f766e; border-radius:8px; overflow:hidden; font-size:0.82rem;">
        <div style="background:#0f766e; color:#fff; padding:8px; font-weight:bold; text-align:center;">
          📄 ${rec.title || "تقرير وارد"} (للقراءة فقط 🔒)
        </div>
        <div style="padding:8px; line-height:1.8;">
          <div><b>الآلة:</b> ${rec.machine || "—"} | <b>الوردية:</b> ${rec.shiftName || "—"}</div>
          <div><b>التاريخ والوقت:</b> ${rec.timestamp || rec.date || "—"}</div>
          ${rec.detailsText ? `<div style="margin-top:6px; background:#f8fafc; padding:6px; border-radius:6px;"><b>التفاصيل:</b> ${rec.detailsText}</div>` : ""}
          ${rec.summaryText ? `<div style="margin-top:6px; background:#f0fdf4; padding:6px; border-radius:6px;">${rec.summaryText}</div>` : ""}
        </div>
      </div>
    `;
  }

  if (typeof lockShiftReportReadOnly === "function") lockShiftReportReadOnly();
}

window.previewFeederCardReadOnly = renderFormattedCardInsideProdDept;
window.previewFeederCardInFlipbook = renderFormattedCardInsideProdDept;

setInterval(function () {
  const view = document.getElementById("shiftReportView");
  if (view && view.classList.contains("active")) {
    view.querySelectorAll("button").forEach(b => {
      const t = (b.textContent || "").trim();
      if (t.includes("حفظ وإرسال") || t.includes("حفظ التقرير")) {
        b.style.display = "none";
      }
    });
  }
}, 400);
 // === تحديث دفتر دائرة الإنتاج: إلغاء الصفحة الفاضية الثابتة وعرض الإنتاج اليومي للآلة بأسماء الموظفين فقط ===
fbCurrentPage = 1;

function getFbMachineAndShift() {
  const mSel = document.getElementById("srMachine");
  const sSel = document.getElementById("srShift");
  const mIdx = mSel ? Number(mSel.value) : 0;
  const sIdx = sSel ? Number(sSel.value) : 0;
  const mNames = typeof machineNames !== "undefined"
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const sNames = ["الصباح", "المساء", "الليل"];
  const sKeywords = ["صباح", "مساء", "ليل"];
  return {
    mIdx,
    sIdx,
    mName: mNames[mIdx] || "آلة كومباكتا 1",
    sName: sNames[sIdx] || "الصباح",
    sKey: sKeywords[sIdx] || "صباح"
  };
}

function extractEmployeesForReport(rep, mIdx, sIdx) {
  const names = [];

  if (rep.rawProData && Array.isArray(rep.rawProData.workers)) {
    rep.rawProData.workers.forEach(w => {
      if (w && w.name) {
        const label = w.role ? `${w.name} — ${w.role}` : w.name;
        if (!names.includes(label)) names.push(label);
      }
    });
  }

  if (names.length === 0 && rep.paperSnapshot && Array.isArray(rep.paperSnapshot.inputsData)) {
    rep.paperSnapshot.inputsData.forEach(item => {
      const val = (item.val || "").trim();
      if (
        !item.id &&
        val.length >= 3 &&
        !/^\d+([:./-]\d+)*$/.test(val) &&
        !val.includes("ساعات") &&
        !val.startsWith("دوام الطاقم")
      ) {
        if (!names.includes(val)) names.push(val);
      }
    });
  }

  const remarksTxt = rep.remarks || rep.rawProData?.remarks || "";
  if (names.length === 0 && typeof remarksTxt === "string" && remarksTxt.includes("دوام الطاقم:")) {
    const raw = remarksTxt.split("دوام الطاقم:")[1] || "";
    raw.split("-").forEach(part => {
      const clean = part.replace(/\(.*?\)/g, "").trim();
      if (clean && !names.includes(clean)) names.push(clean);
    });
  }

  if (names.length === 0 && typeof appState !== "undefined" && appState.schedule) {
    const roles = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders))
      ? roleHeaders
      : [
          { key: "op1", title: "مشغل آلة أول" },
          { key: "op_first", title: "مشغل آلة أول" },
          { key: "asst", title: "مساعد فني" },
          { key: "tech_assist", title: "مساعد فني" },
          { key: "sticker", title: "عامل ستيكر" },
          { key: "daily", title: "عامل يومي" }
        ];
    roles.forEach(r => {
      const list = appState.schedule[`m${mIdx}_s${sIdx}_${r.key}`] || [];
      list.forEach(emp => {
        if (emp && emp.name) {
          const label = `${emp.name} (${r.title})`;
          if (!names.includes(label)) names.push(label);
        }
      });
    });
  }

  return names;
}

function getFilteredDailyProductionPages(mName, sKey, mIdx, sIdx) {
  const unified = [];

  const locked = Array.isArray(appState?.lockedLeaderReports) ? appState.lockedLeaderReports : [];
  locked.forEach(r => {
    const rMachine = (r.machine || "").trim();
    const rShift = (r.shift || "").trim();
    if ((rMachine === mName || rMachine.includes(mName)) && rShift.includes(sKey)) {
      unified.push({
        id: r.id,
        sourceType: "locked",
        machine: r.machine,
        shift: r.shift,
        date: r.date || "—",
        total: r.total ?? 0,
        good: r.good ?? 0,
        waste: r.waste ?? 0,
        hours: r.hours || "—",
        stops: r.stops || "—",
        remarks: r.remarks || "لا توجد ملاحظات",
        paperSnapshot: r.paperSnapshot || null,
        employees: extractEmployeesForReport(r, mIdx, sIdx)
      });
    }
  });

  const cards = [
    ...(Array.isArray(appState?.productionDeptCards) ? appState.productionDeptCards : []),
    ...(Array.isArray(appState?.leaderInbox) ? appState.leaderInbox : [])
  ].filter((item, idx, arr) => idx === arr.findIndex(x => String(x.id) === String(item.id)));

  cards.forEach(c => {
    if (!c.rawProData) return;
    const p = c.rawProData;
    const cMachine = (p.machineName || c.machine || "").trim();
    const cShift = (p.shiftName || c.shiftName || "").trim();
    if ((cMachine === mName || cMachine.includes(mName)) && cShift.includes(sKey)) {
      unified.push({
        id: c.id,
        sourceType: "card",
        machine: cMachine,
        shift: cShift,
        date: `${p.dayName || ""} ${p.date || c.date || c.timestamp || ""}`.trim(),
        total: p.total ?? 0,
        good: p.good ?? 0,
        waste: p.waste ?? 0,
        hours: p.hours || "8:00 ساعات",
        stops: p.sig ? `ملزمة / إصدار: ${p.sig}` : "—",
        remarks: p.remarks || "لا توجد ملاحظات",
        rawProData: p,
        employees: extractEmployeesForReport(c, mIdx, sIdx)
      });
    }
  });

  return unified;
}

function selectFlipbookShift(shiftIdx) {
  const sSel = document.getElementById("srShift");
  if (sSel) {
    sSel.value = String(shiftIdx);
    if (typeof autoFillCrew === "function") autoFillCrew();
  }
  fbCurrentPage = 1;
  renderFlipbookUI(true);
}

function onFlipbookMachineChange() {
  if (typeof autoFillCrew === "function") autoFillCrew();
  fbCurrentPage = 1;
  renderFlipbookUI(true);
}

function turnFlipbookPage(delta) {
  const { mIdx, sIdx, mName, sKey } = getFbMachineAndShift();
  const pages = getFilteredDailyProductionPages(mName, sKey, mIdx, sIdx);
  const totalPages = Math.max(1, pages.length);
  const next = fbCurrentPage + delta;
  if (next < 1 || next > totalPages) return;
  fbCurrentPage = next;
  renderFlipbookUI(true);
}

function renderFlipbookUI(animateTurn) {
  const box = document.getElementById("shiftReportContainer");
  if (!box) return;

  const srView = document.getElementById("shiftReportView");
  const isProdDeptView = srView && srView.style.display !== "none" && srView.contains(box);

  let toolbar = document.getElementById("flipbookToolbarHost");
  if (!toolbar) {
    toolbar = document.createElement("div");
    toolbar.id = "flipbookToolbarHost";
    box.insertBefore(toolbar, box.firstChild);
  }

  let page1 = document.getElementById("fbPage1Host");
  if (!page1) {
    page1 = document.createElement("div");
    page1.id = "fbPage1Host";
    const children = Array.from(box.children).filter(
      el => el.id !== "flipbookToolbarHost" && el.id !== "fbExtraPagesHost"
    );
    children.forEach(ch => page1.appendChild(ch));
    box.appendChild(page1);
  }

  let extraHost = document.getElementById("fbExtraPagesHost");
  if (!extraHost) {
    extraHost = document.createElement("div");
    extraHost.id = "fbExtraPagesHost";
    box.appendChild(extraHost);
  }

  if (!isProdDeptView) {
    toolbar.style.display = "none";
    extraHost.style.display = "none";
    page1.style.display = "block";
    return;
  }

  toolbar.style.display = "block";
  page1.style.display = "none";
  extraHost.style.display = "block";

  const { mIdx, sIdx, mName, sName, sKey } = getFbMachineAndShift();
  const dailyPages = getFilteredDailyProductionPages(mName, sKey, mIdx, sIdx);
  const totalPages = dailyPages.length;

  if (fbCurrentPage > totalPages) fbCurrentPage = Math.max(1, totalPages);

  const indicatorTitle = totalPages > 0
    ? `📄 صفحة ${fbCurrentPage} / ${totalPages} : تقرير الإنتاج اليومي`
    : `📭 لا يوجد إنتاج مسجل بعد`;

  toolbar.innerHTML = `
    <div class="flipbook-toolbar">
      <div class="flipbook-shift-pills">
        <button type="button" class="fb-pill ${sIdx === 0 ? "active" : ""}" onclick="selectFlipbookShift(0)">☀️ دفتر الصباح</button>
        <button type="button" class="fb-pill ${sIdx === 1 ? "active" : ""}" onclick="selectFlipbookShift(1)">🌆 دفتر المساء</button>
        <button type="button" class="fb-pill ${sIdx === 2 ? "active" : ""}" onclick="selectFlipbookShift(2)">🌙 دفتر الليل</button>
      </div>
      <div class="flipbook-nav-row">
        <button type="button" class="fb-nav-btn" onclick="turnFlipbookPage(-1)" ${fbCurrentPage <= 1 ? "disabled" : ""}>▶ السابقة</button>
        <div class="fb-page-indicator">
          <div>${indicatorTitle}</div>
          <small style="color:#cbd5e1;">${mName} — وردية ${sName}</small>
        </div>
        <button type="button" class="fb-nav-btn" onclick="turnFlipbookPage(1)" ${fbCurrentPage >= totalPages ? "disabled" : ""}>التالية ◀</button>
      </div>
      <div style="display:flex; gap:6px; margin-top:8px; background:#0f172a; padding:6px; border-radius:8px;">
        <select onchange="document.getElementById('srMachine').value=this.value; onFlipbookMachineChange();"
          style="flex:1; padding:6px; border-radius:6px; font-weight:bold; background:#fff; color:#111;">
          <option value="0" ${mIdx === 0 ? "selected" : ""}>آلة كومباكتا 1</option>
          <option value="1" ${mIdx === 1 ? "selected" : ""}>آلة كومباكتا 2</option>
          <option value="2" ${mIdx === 2 ? "selected" : ""}>آلة الروتمان</option>
        </select>
      </div>
    </div>
  `;

  if (animateTurn) {
    extraHost.classList.remove("flipbook-page-anim");
    void extraHost.offsetWidth;
    extraHost.classList.add("flipbook-page-anim");
  }

  if (totalPages === 0) {
    extraHost.innerHTML = `
      <div class="item-card" style="text-align:center; padding:20px; border-right:4px solid #f59e0b; background:#fffbeb; color:#92400e;">
        <div style="font-size:1.5rem; margin-bottom:6px;">📭</div>
        <strong>لا يوجد إنتاج يومي مسجل لـ (${mName} - وردية ${sName})</strong>
        <p style="font-size:0.8rem; margin:6px 0 0; color:#78350f;">
          تظهر هنا تلقائياً صفحات الإنتاج اليومي للآلة مع أسماء الموظفين فور إرسالها من قائد الآلة.
        </p>
      </div>
    `;
    return;
  }

  const currentRep = dailyPages[fbCurrentPage - 1];
  renderSingleDailyProductionPage(extraHost, currentRep, fbCurrentPage, totalPages);
}
function renderSingleDailyProductionPage(host, rep, pageNum, totalPages) {
  const empBadges = rep.employees && rep.employees.length > 0
    ? rep.employees.map((name, i) => '<span style="display:inline-block; background:#eff6ff; color:#1e3a8a; border:1px solid #bfdbfe; padding:3px 8px; border-radius:6px; font-size:0.78rem; font-weight:700; margin:2px;">' + (i + 1) + '. ' + name + '</span>').join("")
    : '<span style="color:#b91c1c; font-size:0.78rem;">لم تُسجل أسماء موظفين في هذا التقرير.</span>';

  let actionBtnHtml = "";
  if (rep.sourceType === "locked" && rep.paperSnapshot) {
    actionBtnHtml = '<button type="button" class="submit-btn" style="background:#1e3a8a; margin-top:6px; padding:8px; font-size:0.82rem;" onclick="openSentOfficialPaper(' + rep.id + ')">📄 فتح الورقة الرسمية المعبأة (A4 / طباعة PDF)</button>';
  } else if (rep.sourceType === "card") {
    actionBtnHtml = '<div id="fbCardPreviewHost" style="margin-top:6px;"></div><button type="button" class="submit-btn" style="background:#1e3a8a; margin-top:6px; padding:8px; font-size:0.82rem;" onclick="renderFormattedCardInsideProdDept(\'' + rep.id + '\')">👁️ عرض تفاصيل الورقة الكاملة</button>';
  }

  host.innerHTML = [
    '<div class="item-card" style="border-right:5px solid #15803d; background:#ffffff; color:#0f172a;">',
      '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:6px; margin-bottom:8px;">',
        '<div>',
          '<strong style="font-size:0.95rem; color:#15803d;">🖨️ ' + rep.machine + ' — ' + rep.shift + '</strong><br>',
          '<small style="color:#64748b;">📅 التاريخ: ' + rep.date + '</small>',
        '</div>',
        '<span style="background:#dcfce7; color:#15803d; padding:3px 8px; border-radius:6px; font-size:0.75rem; font-weight:800;">صفحة ' + pageNum + ' من ' + totalPages + '</span>',
      '</div>',
      '<div style="margin-bottom:8px;">',
        '<div style="font-weight:800; font-size:0.8rem; color:#1e3a8a; margin-bottom:4px;">👥 أسماء الموظفين المشاركين في الإنتاج:</div>',
        '<div>' + empBadges + '</div>',
      '</div>',
      '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #cbd5e1; text-align:center; margin-bottom:8px;">',
        '<div><small style="color:#475569;">الملازم السليمة</small><br><strong style="color:#15803d; font-size:0.95rem;">' + rep.good + '</strong></div>',
        '<div><small style="color:#475569;">إجمالي المطبوع</small><br><strong style="color:#1e3a8a; font-size:0.95rem;">' + rep.total + '</strong></div>',
        '<div><small style="color:#475569;">الملازم التالفة</small><br><strong style="color:#dc2626; font-size:0.95rem;">' + rep.waste + '</strong></div>',
      '</div>',
      '<div style="font-size:0.78rem; line-height:1.6; background:#f1f5f9; padding:6px 8px; border-radius:6px; margin-bottom:6px;">',
        '<div>⏱️ <b>الساعات والتفاصيل:</b> ' + rep.hours + ' (' + rep.stops + ')</div>',
        '<div>💬 <b>ملاحظات الوردية:</b> ' + rep.remarks + '</div>',
      '</div>',
      actionBtnHtml,
    '</div>'
  ].join("");
}

if (document.getElementById("shiftReportView") && document.getElementById("shiftReportView").classList.contains("active")) {
  renderFlipbookUI(false);
}
// === استعادة شاشة قائد الآلة الأصلية وحصر دفتر الإنتاج داخل دائرة الإنتاج فقط ===
(function restoreOriginalLeaderScreen() {
  setInterval(function () {
    const lv = document.getElementById("leaderView");
    const lc = document.getElementById("leaderContainer");
    const srView = document.getElementById("shiftReportView");
    const srBox = document.getElementById("shiftReportContainer");

    if (!srBox) return;

    const isLeaderActive = lv && (lv.classList.contains("active") || lv.style.display !== "none");
    const isProdDeptActive = srView && (srView.classList.contains("active") || srView.style.display !== "none");

    // 1. إذا كانت شاشة قائد الآلة مفتوحة: أخرج حاوية دائرة الإنتاج منها وأعد رسم شاشة قائد الآلة الأصلية
    if (isLeaderActive && lc) {
      if (lc.contains(srBox)) {
        srBox.style.display = "none";
        if (srView) srView.appendChild(srBox);
        if (typeof renderLeader === "function") renderLeader();
      }
      // إخفاء أي بطاقة تقرير مقحمة داخل شاشة قائد الآلة
      const extraHost = lc.querySelector("#fbExtraPagesHost");
      const toolbarHost = lc.querySelector("#flipbookToolbarHost");
      if (extraHost) extraHost.remove();
      if (toolbarHost) toolbarHost.remove();
    }

    // 2. إذا كانت شاشة دائرة الإنتاج مفتوحة: أظهر حاوية الدفتر بداخلها فقط
    if (isProdDeptActive && srView) {
      if (!srView.contains(srBox)) srView.appendChild(srBox);
      srBox.style.display = "block";
    }
  }, 250);
})();
// === قفل جميع الأوراق والمدخلات والجداول داخل دائرة الإنتاج لتكون للقراءة فقط (Read-Only) ===
(function enforceStrictReadOnlyInProdDept() {
  // 1. تنسيق بصري يمنع التعديل ويوضح أن الورقة مقفلة للقراءة فقط
  const roCss = document.createElement("style");
  roCss.textContent = `
    #shiftReportView.prod-readonly-active #officialInlinePaper input,
    #shiftReportView.prod-readonly-active #fbCardPreviewHost input,
    #shiftReportView.prod-readonly-active #fbCardPreviewHost textarea,
    #shiftReportView.prod-readonly-active #fbCardPreviewHost select {
      pointer-events: none !important;
      user-select: none !important;
      -webkit-user-select: none !important;
      background-color: transparent !important;
    }
    #shiftReportView.prod-readonly-active #officialOpsGrid td {
      pointer-events: none !important;
      cursor: default !important;
    }
  `;
  document.head.appendChild(roCss);

  // 2. دالة القفل الفوري لجميع عناصر الإدخال داخل أوراق دائرة الإنتاج
  window.lockShiftReportReadOnly = function () {
    const srView = document.getElementById("shiftReportView");
    if (!srView) return;

    // إذا كان قائد الآلة يعبئ ورقته حالياً، اتركها مفتوحة له فقط
    if (window.isLeaderOfficialSheetMode) {
      srView.classList.remove("prod-readonly-active");
      return;
    }

    srView.classList.add("prod-readonly-active");

    // قفل جميع خانات الإدخال داخل الورقة الرسمية وبطاقات وحدة التغذية
    const containers = [
      document.getElementById("officialInlinePaper"),
      document.getElementById("fbCardPreviewHost"),
      document.getElementById("fbExtraPagesHost")
    ];

    containers.forEach(box => {
      if (!box) return;
      box.querySelectorAll("input, textarea, select").forEach(el => {
        // استثناء أدوات اختيار الآلة والتاريخ في شريط الدفتر العلوي فقط
        if (el.closest("#flipbookToolbarHost")) return;
        el.readOnly = true;
        el.disabled = true;
        el.setAttribute("readonly", "readonly");
        el.setAttribute("disabled", "disabled");
      });

      // تعطيل النقر على خلايا جدول الربع ساعة
      box.querySelectorAll("#officialOpsGrid td").forEach(td => {
        td.onclick = null;
      });

      // إخفاء أي أزرار حفظ أو إرسال قد تظهر داخل الأوراق المعروضة
      box.querySelectorAll("button").forEach(btn => {
        const txt = (btn.textContent || "").trim();
        if (txt.includes("حفظ") || txt.includes("إرسال")) {
          btn.style.display = "none";
        }
      });
    });
  };

  // 3. ربط القفل تلقائياً عند فتح الورقة الرسمية من داخل دفتر دائرة الإنتاج
  const _origOpenSentPaper = window.openSentOfficialPaper;
  if (typeof _origOpenSentPaper === "function") {
    window.openSentOfficialPaper = function () {
      window.isLeaderOfficialSheetMode = false;
      _origOpenSentPaper.apply(this, arguments);
      setTimeout(window.lockShiftReportReadOnly, 200);
      setTimeout(window.lockShiftReportReadOnly, 500);
    };
  }

  // 4. مراقبة مستمرة لضمان بقاء كل الأوراق المعروضة في دائرة الإنتاج للقراءة فقط
  setInterval(function () {
    const srView = document.getElementById("shiftReportView");
    const isProdOpen = srView && (srView.classList.contains("active") || srView.style.display !== "none");
    if (isProdOpen && !window.isLeaderOfficialSheetMode) {
      window.lockShiftReportReadOnly();
    }
  }, 400);
})();
// === إضافة: حفظ التحديث كل ربع ساعة + إرسال الورقة الرسمية إلى دائرة الإنتاج ===
(function () {
  function getDraftKey() {
    const m = document.getElementById("srMachine")?.value ?? "0";
    const s = document.getElementById("srShift")?.value ?? "0";
    const d = document.getElementById("srDate")?.value || new Date().toISOString().slice(0, 10);
    return `sr_quarter_draft_m${m}_s${s}_${d}`;
  }

  window.saveQuarterUpdateDraft = async function (silent) {
    const paper = document.getElementById("officialInlinePaper");
    if (!paper) return;
    const inputsData = Array.from(paper.querySelectorAll("input")).map(inp => ({
      id: inp.id || "",
      val: inp.value
    }));
    const redCells = Array.from(paper.querySelectorAll("#officialOpsGrid td.q-red-on")).map(
      td => td.parentElement.rowIndex + "_" + td.cellIndex
    );
    const key = getDraftKey();
    const payload = { inputsData, redCells, savedAt: new Date().toLocaleTimeString("ar-SA") };

    try { localStorage.setItem(key, JSON.stringify(payload)); } catch (e) {}
    if (typeof appState !== "undefined") {
      if (!appState.shiftQuarterDrafts) appState.shiftQuarterDrafts = {};
      appState.shiftQuarterDrafts[key] = payload;
      if (!silent && typeof saveToCloud === "function") await saveToCloud();
    }
    if (!silent) {
      alert(`✅ تم حفظ التحديث المؤقت للوردية (${payload.savedAt})\nيمكنك إغلاق الصفحة والعودة لإكمال كل ربع ساعة.`);
    }
  };

  window.restoreQuarterUpdateDraft = function () {
    if (!window.isLeaderOfficialSheetMode) return;
    const paper = document.getElementById("officialInlinePaper");
    if (!paper) return;
    const key = getDraftKey();
    let draft = appState?.shiftQuarterDrafts?.[key];
    if (!draft) {
      try { draft = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    }
    if (!draft) return;

    const allInputs = Array.from(paper.querySelectorAll("input"));
    (draft.inputsData || []).forEach((item, idx) => {
      if (allInputs[idx] && item.val !== "") allInputs[idx].value = item.val;
    });

    const grid = document.getElementById("officialOpsGrid");
    if (grid && Array.isArray(draft.redCells)) {
      grid.querySelectorAll("td.q-red-on").forEach(td => td.classList.remove("q-red-on"));
      draft.redCells.forEach(coord => {
        const [r, c] = coord.split("_").map(Number);
        if (grid.rows[r]?.cells[c]) grid.rows[r].cells[c].classList.add("q-red-on");
      });
      Array.from(grid.tBodies[0].rows).forEach(tr => {
        const cnt = tr.querySelectorAll("td.q-red-on").length;
        if (tr.cells[27]) tr.cells[27].textContent = cnt > 0 ? Math.floor(cnt / 4) + ":" + ((cnt % 4) * 15 || "00") : "";
      });
    }
    if (typeof window.calcShiftSigs === "function") window.calcShiftSigs();
  };

  // حفظ تلقائي صامت عند أي ضغطة على مربعات الربع ساعة أو تعديل العدادات
  document.addEventListener("click", function (e) {
    if (window.isLeaderOfficialSheetMode && e.target.closest("#officialOpsGrid td")) {
      setTimeout(() => window.saveQuarterUpdateDraft(true), 150);
    }
  });
  document.addEventListener("input", function (e) {
    if (window.isLeaderOfficialSheetMode && e.target.closest("#officialInlinePaper")) {
      window.saveQuarterUpdateDraft(true);
    }
  });

  // استعادة المسودة عند فتح الورقة الرسمية لقائد الآلة
  const _prevOpenLeaderSheet = window.openLeaderOfficial8HourSheet;
  if (typeof _prevOpenLeaderSheet === "function") {
    window.openLeaderOfficial8HourSheet = function () {
      _prevOpenLeaderSheet.apply(this, arguments);
      setTimeout(window.restoreQuarterUpdateDraft, 120);
    };
  }

  // إضافة زري (حفظ التحديث كل ربع ساعة) و(إرسال إلى دائرة الإنتاج) في أسفل الورقة الرسمية
  setInterval(function () {
    if (!window.isLeaderOfficialSheetMode) return;
    const srBox = document.getElementById("shiftReportContainer");
    const paper = document.getElementById("officialInlinePaper");
    if (!srBox || !paper) return;

    if (!document.getElementById("leaderSheetExtraActions")) {
      const box = document.createElement("div");
      box.id = "leaderSheetExtraActions";
      box.style.cssText = "display:flex; flex-direction:column; gap:8px; margin-top:10px;";

      const saveQBtn = document.createElement("button");
      saveQBtn.type = "button";
      saveQBtn.textContent = "⏱️ حفظ التحديث (كل ربع ساعة / استكمال لاحقاً)";
      saveQBtn.style.cssText = "width:100%; background:#0284c7; color:#fff; border:none; padding:11px; border-radius:8px; font-weight:bold; font-size:0.9rem; cursor:pointer;";
      saveQBtn.onclick = () => window.saveQuarterUpdateDraft(false);

      const sendProdBtn = document.createElement("button");
      sendProdBtn.type = "button";
      sendProdBtn.textContent = "🏭 إرسال التقرير إلى دائرة الإنتاج (دفتر الإنتاج اليومي)";
      sendProdBtn.style.cssText = "width:100%; background:#15803d; color:#fff; border:none; padding:11px; border-radius:8px; font-weight:bold; font-size:0.9rem; cursor:pointer;";
      sendProdBtn.onclick = async () => {
        await window.saveQuarterUpdateDraft(true);
        if (typeof window.sendOfficialSheetToDailyBook === "function") {
          await window.sendOfficialSheetToDailyBook();
        }
      };

      box.append(saveQBtn, sendProdBtn);
      srBox.appendChild(box);
    }
  }, 400);
})();
// === إصلاح زر الإرسال لدائرة الإنتاج + عرض الورقة الرسمية (جدول المربعات) مباشرة في الدفتر ===
window.sendOfficialSheetToDailyBook = async function () {
  const paper = document.getElementById("officialInlinePaper");
  if (!paper) return alert("⚠️ يرجى فتح ورقة تقرير الوردية أولاً.");

  const mSel = document.getElementById("srMachine");
  const sSel = document.getElementById("srShift");
  const dInp = document.getElementById("srDate");
  const mIdx = mSel ? Number(mSel.value) : 0;
  const sIdx = sSel ? Number(sSel.value) : 0;
  const mList = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const sLabels = ["صباح A.M", "مساء P.M", "ليل NIGHT"];
  const mName = mList[mIdx] || "آلة كومباكتا 1";
  const sName = sLabels[sIdx] || "صباح A.M";
  const repDate = (dInp && dInp.value) ? dInp.value : new Date().toISOString().slice(0, 10);

  const inputsData = Array.from(paper.querySelectorAll("input")).map(inp => ({
    id: inp.id || "",
    val: inp.value.trim()
  }));
  const redCells = Array.from(paper.querySelectorAll("#officialOpsGrid td.q-red-on")).map(
    td => td.parentElement.rowIndex + "_" + td.cellIndex
  );

  const total = paper.querySelector("#srTotal")?.textContent || "0";
  const good = paper.querySelector("#srGood")?.textContent || "0";
  const waste = paper.querySelector("#srWaste")?.value || "0";
  const remarks = paper.querySelector("#srRemarks")?.value.trim() || "لا توجد ملاحظات";

  if (typeof window.appState === "undefined") window.appState = {};
  if (!Array.isArray(appState.lockedLeaderReports)) appState.lockedLeaderReports = [];

  const record = {
    id: Date.now(),
    machine: mName,
    mIdx: mIdx,
    shift: sName,
    sIdx: sIdx,
    isoDate: repDate,
    date: repDate,
    total: total,
    good: good,
    waste: waste,
    remarks: remarks,
    locked: true,
    paperSnapshot: { inputsData, redCells }
  };

  appState.lockedLeaderReports.unshift(record);
  if (typeof saveToCloud === "function") await saveToCloud();
  alert(`✅ تم إرسال الورقة الرسمية بنجاح إلى دفتر دائرة الإنتاج!\n(${mName} — ${sName} | ${repDate})`);
};

// عرض الورقة الرسمية الكاملة (جدول المربعات) مباشرةً داخل صفحة الدفتر في دائرة الإنتاج
const _origRenderSinglePage = window.renderSingleDailyProductionPage;
window.renderSingleDailyProductionPage = function (host, rep, pageNum, totalPages) {
  if (typeof _origRenderSinglePage === "function") {
    _origRenderSinglePage.apply(this, arguments);
  }

  // إذا كان التقرير يحتوي على لقطة الورقة الرسمية (جدول الـ 8 ساعات)، اعرضها مباشرةً أسفل البطاقة للقراءة فقط
  if (rep && rep.paperSnapshot) {
    const inlineHost = document.createElement("div");
    inlineHost.id = "prodDeptInlineSheetHost";
    inlineHost.style.marginTop = "8px";
    host.appendChild(inlineHost);

    // بناء نسخة للعرض فقط من الورقة الرسمية
    const tempBox = document.createElement("div");
    if (typeof window.renderShiftReportForm === "function") {
      // حفظ الحالة الحالية وإعادة بناء الورقة داخل الحاوية المؤقتة
      const srBox = document.getElementById("shiftReportContainer");
      const wrap = srBox ? srBox.querySelector(".off-wrap") : null;
      if (wrap) {
        const cloneWrap = wrap.cloneNode(true);
        const clonePaper = cloneWrap.querySelector("#officialInlinePaper");
        if (clonePaper) {
          clonePaper.id = "prodReadOnlyPaper";
          // تعبئة الخانات المعبأة وقفلها
          const allInputs = Array.from(clonePaper.querySelectorAll("input"));
          (rep.paperSnapshot.inputsData || []).forEach((item, idx) => {
            if (allInputs[idx]) {
              allInputs[idx].value = item.val || "";
              allInputs[idx].readOnly = true;
              allInputs[idx].disabled = true;
            }
          });
          // تلوين مربعات الربع ساعة الحمراء وقفلها
          const grid = clonePaper.querySelector("#officialOpsGrid");
          if (grid && Array.isArray(rep.paperSnapshot.redCells)) {
            grid.querySelectorAll("td.q-red-on").forEach(td => td.classList.remove("q-red-on"));
            rep.paperSnapshot.redCells.forEach(coord => {
              const [r, c] = coord.split("_").map(Number);
              if (grid.rows[r]?.cells[c]) grid.rows[r].cells[c].classList.add("q-red-on");
            });
            Array.from(grid.tBodies[0].rows).forEach(tr => {
              const cnt = tr.querySelectorAll("td.q-red-on").length;
              if (cnt > 0 && tr.cells[27]) {
                tr.cells[27].textContent = Math.floor(cnt / 4) + ":" + ((cnt % 4) * 15 || "00");
              }
              for (let c = 2; c <= 25; c++) {
                if (tr.cells[c]) tr.cells[c].onclick = null;
              }
            });
          }
        }
        inlineHost.appendChild(cloneWrap);
      }
    }
  }
};


