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
  const total = document.getElementById("srTotal").innerText;
  const good = document.getElementById("srGood").innerText;
  const waste = document.getElementById("srWaste").value || 0;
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
    total,
    good,
    waste,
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
      done: `إنتاج سليم: ${good} | إجمالي: ${total} | ساعات: ${hours} | تفاصيل: ${activeStops}`,
      dropped: `تالف: ${waste} | ملاحظات: ${remarks}`,
      date: record.date
    });
  }

  if (typeof applyAllUI === "function") applyAllUI();
  if (typeof saveToCloud === "function") saveToCloud();
  alert("تم إرسال التقرير بنجاح كنسخة رسمية مقفلة لا يمكن التعديل عليها 🔒✅");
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
    holder.innerHTML = adminItems.length ? `<div style="font-weight:800;font-size:0.78rem;margin:6px 0;">📩 تقارير قادة الآلات الواردة (مقفلة 🔒):</div>` + makeHtml(adminItems) : "";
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
    fHolder.innerHTML = feederItems.length ? `<div style="font-weight:800;font-size:0.78rem;margin:6px 0;">📩 تقارير قادة الآلات الواردة (للقراءة فقط 🔒):</div>` + makeHtml(feederItems) : "";
  }
}

setInterval(renderLockedReportsInTargets, 1200);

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
