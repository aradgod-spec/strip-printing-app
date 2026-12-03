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

function openShiftReport() {
  openView("shiftReportView");
  renderShiftReportForm();
}

function renderShiftReportForm() {
  const box = document.getElementById("shiftReportContainer");
  if (!box) return;

  box.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
      <div>
        <label style="font-size:0.75rem;font-weight:700;">الآلة (MACHINE):</label>
        <select id="srMachine" onchange="autoFillCrew()">
          <option value="0">آلة كومباكتا 1</option>
          <option value="1">آلة كومباكتا 2</option>
          <option value="2">آلة الروتمان</option>
        </select>
      </div>
      <div>
        <label style="font-size:0.75rem;font-weight:700;">الوردية (SHIFT):</label>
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
      <strong style="font-size:0.76rem; color:#15803d;">بيانات الإصدار (Edition) والتصنيف:</strong>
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
      <strong style="font-size:0.76rem; color:#1e3a8a;">الطاقم المعبأ تلقائياً من الجدول (حتى 12 خانة):</strong>
      <div id="srCrewPreview" style="font-size:0.74rem; margin-top:4px;"></div>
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

    <div style="font-weight:700; font-size:0.76rem; margin-bottom:4px;">⏱️ تسجيل أوقات التشغيل والتوقفات:</div>
    <div id="srStopsList">
      ${stopReasons.map((st, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding:4px 0; font-size:0.74rem;">
          <span><b>${st.ar}</b> <small style="color:var(--muted);">(${st.en})</small></span>
          <input type="text" id="stopTime_${idx}" placeholder="الوقت" style="width:100px; margin:0; padding:4px; font-size:0.72rem;" />
        </div>`).join("")}
    </div>

    <label style="font-size:0.75rem;font-weight:700;margin-top:8px;display:block;">ملاحظات (REMARKS):</label>
    <textarea id="srRemarks" rows="2" placeholder="اكتب أي ملاحظات للوردية..."></textarea>

    <button class="submit-btn" style="background:#15803d;" onclick="saveAndPrintShiftReport()">🖨️ حفظ وطباعة التقرير الرسمي (A4)</button>
  `;

  document.getElementById("srMachine").value = currentMachine;
  document.getElementById("srShift").value = currentShift;
  document.getElementById("srDate").valueAsDate = new Date();
  autoFillCrew();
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

  const stopRows = stopReasons.map((st, idx) => {
    const val = document.getElementById(`stopTime_${idx}`).value.trim();
    const cells = Array.from({ length: 8 }, () => `<td class="q-cell"><span>45</span><span>30</span><span>15</span></td>`).join("");
    return `<tr>
      <td class="st-ar">${st.ar}</td>
      <td class="st-en">${st.en}</td>
      ${cells}
      <td style="font-weight:bold;">${val}</td>
    </tr>`;
  }).join("");

  const area = getPrintArea();
  area.innerHTML = `
    <div style="border:2px solid #000; padding:6px; font-family:Tahoma, sans-serif; direction:rtl;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #15803d; padding-bottom:4px; margin-bottom:4px;">
        <div style="font-size:9pt;"><b>دائرة الإنتاج</b><br>وحدة الطباعة</div>
        <div style="text-align:center;"><b style="font-size:12pt; color:#15803d;">مجمع الملك فهد لطباعة المصحف الشريف</b><br><span style="background:#5b9bd5; color:#fff; padding:2px 12px; font-size:9pt; font-weight:bold;">تقرير إنتاج الوردية - الطباعة | SHIFT PRODUCTION REPORT - PRINTING</span></div>
        <div style="font-size:9pt;"><b>رؤية 2030</b></div>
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

      <div style="display:grid; grid-template-columns: 1.15fr 0.85fr; gap:4px; margin-top:4px;">
        <table class="sr-crew-tbl">
          <thead>
            <tr style="background:#5b9bd5; color:#fff;">
              <th style="width:10%;">NO</th><th>الاسم NAME</th><th style="width:24%;">الزمن TIME</th><th style="width:22%;">رقم الكمبيوتر COMP.NO</th>
            </tr>
          </thead>
          <tbody>${crewRows}</tbody>
        </table>
        <table class="sr-count-tbl">
          <tr style="background:#a9d08e;"><td><b>العدد عند بداية الوردية</b><br><small>START SHIFT COUNTER</small></td><td style="font-size:11pt;font-weight:bold;">${document.getElementById("srStart").value || 0}</td></tr>
          <tr style="background:#a9d08e;"><td><b>العدد عند نهاية الوردية</b><br><small>END SHIFT COUNTER</small></td><td style="font-size:11pt;font-weight:bold;">${document.getElementById("srEnd").value || 0}</td></tr>
          <tr style="background:#a9d08e;"><td><b>إجمالي عدد الملازم المطبوعة</b><br><small>TOTAL PRINTED SIG</small></td><td style="font-size:11pt;font-weight:bold;">${document.getElementById("srTotal").innerText}</td></tr>
          <tr style="background:#a9d08e;"><td><b>الملازم السليمة</b><br><small>GOOD SIG</small></td><td style="font-size:11pt;font-weight:bold;color:#15803d;">${document.getElementById("srGood").innerText}</td></tr>
          <tr style="background:#f4b084;"><td><b>الملازم التالفة</b><br><small>WASTE SIG</small></td><td style="font-size:11pt;font-weight:bold;color:#b91c1c;">${document.getElementById("srWaste").value || 0}</td></tr>
        </table>
      </div>

      <table class="sr-time-tbl" style="margin-top:4px;">
        <thead>
          <tr style="background:#d9e1f2;">
            <th style="width:14%;">البيان</th><th style="width:14%;">TIME الوقت</th>
            <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th>
            <th style="width:10%;">المجموع</th>
          </tr>
        </thead>
        <tbody>${stopRows}</tbody>
      </table>

      <div style="border:1px solid #000; margin-top:4px; padding:4px; font-size:8.5pt;">
        <div style="background:#5b9bd5; color:#fff; padding:2px 6px; font-weight:bold;">ملاحظات REMARKS</div>
        <div style="min-height:24px; padding:4px;">${document.getElementById("srRemarks").value}</div>
      </div>

      <div style="display:flex; justify-content:space-between; margin-top:8px; font-size:9pt; font-weight:bold; padding:0 15px;">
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
    .sr-top-tbl, .sr-crew-tbl, .sr-count-tbl, .sr-time-tbl { width: 100%; border-collapse: collapse; font-size: 7.5pt; text-align: center; }
    .sr-top-tbl td, .sr-crew-tbl th, .sr-crew-tbl td, .sr-count-tbl td, .sr-time-tbl th, .sr-time-tbl td { border: 1px solid #000; padding: 2px 3px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .st-ar { background: #a9d08e !important; font-weight: bold; text-align: right; }
    .st-en { background: #8ea9db !important; font-weight: bold; text-align: left; }
    .q-cell { font-size: 5.5pt; color: #444; }
    .q-cell span { margin: 0 1px; }
  }
`;
document.head.appendChild(srPrintCss);
