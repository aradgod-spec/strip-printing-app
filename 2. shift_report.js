window.openShiftReport = function openShiftReport() {
  let modal = document.getElementById("officialShiftReportModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "officialShiftReportModal";
    document.body.appendChild(modal);
  }

  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

  const saved = (typeof appState !== "undefined" && appState.latestOfficialReport)
    ? appState.latestOfficialReport
    : null;

  const selectedMachine = saved ? saved.machineIdx : 0;
  const selectedShift = saved ? saved.shiftIdx : 0;

  modal.style.cssText = "position:fixed; inset:0; background:#cbd5e1; z-index:99999; overflow-y:auto; display:flex; flex-direction:column; align-items:center; padding:10px;";

  let styleEl = document.getElementById("officialReportPrintStyle");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "officialReportPrintStyle";
    styleEl.textContent = `
      #officialShiftReportModal * { box-sizing: border-box; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .rep-toolbar { width: 100%; max-width: 210mm; background: #1e293b; color: #fff; padding: 10px 14px; border-radius: 8px; margin-bottom: 10px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; }
      .rep-toolbar select, .rep-toolbar button { padding: 6px 12px; border-radius: 6px; border: none; font-weight: bold; font-size: 13px; cursor: pointer; }
      .rep-a4-sheet { width: 210mm; min-height: 296mm; background: #ffffff; color: #111; padding: 6mm 7mm; box-shadow: 0 4px 15px rgba(0,0,0,0.2); display: flex; flex-direction: column; justify-content: space-between; font-size: 9.5px; direction: rtl; }
      .rep-a4-sheet table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      .rep-a4-sheet th, .rep-a4-sheet td { border: 1px solid #333; text-align: center; vertical-align: middle; padding: 1px 2px; overflow: hidden; }
      .bg-blue-header { background-color: #93b0c8 !important; font-weight: bold; }
      .bg-blue-sub    { background-color: #6b93b8 !important; font-weight: bold; }
      .bg-olive-dark  { background-color: #95ad74 !important; font-weight: bold; }
      .bg-green-light { background-color: #c2d6a8 !important; }
      .bg-green-row   { background-color: #d6e4c3 !important; }
      .bg-green-dark  { background-color: #9eb77e !important; }
      .bg-pink-light  { background-color: #dfbac8 !important; }
      .bg-pink-row    { background-color: #e6c6d2 !important; }
      .bg-blue-row    { background-color: #c2d4e3 !important; }
      .bg-yellow-row  { background-color: #ece6a8 !important; }
      .bg-gray-light  { background-color: #d9dde0 !important; }
      .bg-gray-mid    { background-color: #bfc5ca !important; }
      .chk-box { display: inline-block; width: 12px; height: 12px; border: 1px solid #111; background: #fff; text-align: center; line-height: 11px; font-weight: bold; font-size: 10px; }
      @media print {
        @page { size: A4 portrait; margin: 0; }
        body * { visibility: hidden !important; }
        #officialShiftReportModal, #officialShiftReportModal .rep-a4-sheet, #officialShiftReportModal .rep-a4-sheet * { visibility: visible !important; }
        #officialShiftReportModal { position: absolute !important; inset: 0 !important; padding: 0 !important; background: #fff !important; overflow: visible !important; }
        .rep-toolbar { display: none !important; }
        .rep-a4-sheet { width: 210mm !important; height: 296mm !important; min-height: 296mm !important; box-shadow: none !important; margin: 0 !important; padding: 5mm 6mm !important; page-break-inside: avoid !important; page-break-after: avoid !important; }
      }
    `;
    document.head.appendChild(styleEl);
  }

  const machineOpts = machines.map((name, i) => `<option value="${i}" ${i == selectedMachine ? 'selected' : ''}>${name}</option>`).join("");
  modal.innerHTML = `
    <div class="rep-toolbar">
      <div style="display:flex; gap:6px; align-items:center;">
        <select id="repMachineSel" onchange="refreshOfficialReportSheet()">${machineOpts}</select>
        <select id="repShiftSel" onchange="refreshOfficialReportSheet()">
          <option value="0" ${selectedShift == 0 ? 'selected' : ''}>صباح A.M</option>
          <option value="1" ${selectedShift == 1 ? 'selected' : ''}>مساء P.M</option>
          <option value="2" ${selectedShift == 2 ? 'selected' : ''}>ليل NIGHT</option>
        </select>
      </div>
      <div style="display:flex; gap:8px;">
        <button onclick="window.print()" style="background:#16a34a; color:#fff;">🖨️ حفظ PDF / طباعة</button>
        <button onclick="document.getElementById('officialShiftReportModal').remove()" style="background:#dc2626; color:#fff;">✖ إغلاق</button>
      </div>
    </div>
    <div id="officialA4Container" class="rep-a4-sheet"></div>
  `;

  refreshOfficialReportSheet();
};

window.refreshOfficialReportSheet = function refreshOfficialReportSheet() {
  const container = document.getElementById("officialA4Container");
  if (!container) return;

  const m = +document.getElementById("repMachineSel").value;
  const s = +document.getElementById("repShiftSel").value;
  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

  const saved = (typeof appState !== "undefined" && appState.latestOfficialReport &&
                 appState.latestOfficialReport.machineIdx === m &&
                 appState.latestOfficialReport.shiftIdx === s)
    ? appState.latestOfficialReport
    : null;

  let workers = new Array();
  if (saved && Array.isArray(saved.workers)) {
    workers = saved.workers;
  } else if (typeof getCrewListForMachineShift === "function") {
    workers = getCrewListForMachineShift(m, s).filter(w => w.present);
  } else if (typeof appState !== "undefined" && appState.schedule) {
    ["op1", "asst", "daily", "sticker"].forEach(k => {
      const list = appState.schedule[`m${m}_s${s}_${k}`] || new Array();
      list.forEach(emp => workers.push({ name: emp.name, comp: emp.comp, hours: "8 ساعات" }));
    });
  }

  let workerRowsHtml = "";
  for (let i = 0; i < 12; i++) {
    const w = workers[i] || { name: "", comp: "", hours: "" };
    workerRowsHtml += `<tr><td class="bg-olive-dark" style="height:15.5px;">${i + 1}</td><td style="font-weight:bold; font-size:8.5px;">${w.name}</td><td style="font-weight:bold; font-size:8px; color:#1e3a8a;">${w.hours}</td><td style="font-weight:bold; font-size:8.5px;">${w.comp}</td></tr>`;
  }

  const hoursRemarks = workers.length > 0 ? "دوام الطاقم: " + workers.map(w => `${w.name} (${w.hours})`).join(" - ") : "";
  const fullRemarks = saved ? saved.remarks : hoursRemarks;

  const dayStr = saved ? saved.dayName : new Date().toLocaleDateString("ar-SA", { weekday: "long" });
  const dateStr = saved ? saved.date : new Date().toISOString().slice(0, 10);
  const startVal = saved ? saved.start.toLocaleString() : "";
  const endVal = saved ? saved.end.toLocaleString() : "";
  const totalVal = saved ? saved.total.toLocaleString() : "";
  const goodVal = saved ? saved.good.toLocaleString() : "";
  const wasteVal = saved ? saved.waste.toLocaleString() : "";
  const sigVal = saved ? saved.sig : "";

  const ops = [
    { ar: "بداية التشغيل", en: "Start Shift", cls: "bg-green-dark" },
    { ar: "نهاية التشغيل", en: "Finish Shift", cls: "bg-gray-light" },
    { ar: "تغيير بليت", en: "Plate Change", cls: "bg-blue-row" },
    { ar: "انتظار مراقبة", en: "Wait Q.C", cls: "bg-green-row" },
    { ar: "عمل رتوش", en: "Retouch", cls: "bg-gray-light" },
    { ar: "انتظار بليت", en: "Plate Wait", cls: "bg-green-row" },
    { ar: "تغيير بلانشيتة", en: "Blanket Change", cls: "bg-green-dark" },
    { ar: "عطل ميكانيكي", en: "Mech. Stop", cls: "bg-yellow-row" },
    { ar: "عطل كهربائي", en: "Elec. Stop", cls: "bg-green-dark" },
    { ar: "انقطاع ورقي", en: "Paper Break", cls: "bg-pink-row" },
    { ar: "طباعة", en: "Print", cls: "bg-blue-sub" },
    { ar: "ضبط آلة", en: "Press Adjust", cls: "bg-green-row" },
    { ar: "تمسيح", en: "Clen Blanket", cls: "bg-gray-light" },
    { ar: "تغيير ملزمة", en: "Chang Sig", cls: "bg-green-row" },
    { ar: "سحب بروفة", en: "Proof", cls: "bg-yellow-row" },
    { ar: "صيانة خارجية", en: "", cls: "bg-green-row" },
    { ar: "أخرى", en: "Others", cls: "bg-green-dark" }
  ];

  const opsHtml = ops.map(r => {
    let tds = `<td style="text-align:right; padding-right:4px; font-weight:bold;" class="${r.cls}">${r.ar}</td><td style="text-align:left; padding-left:4px; font-weight:bold; font-size:7.5px;" class="${r.cls}">${r.en}</td>`;
    for (let c = 0; c < 26; c++) tds += `<td class="${r.cls}" style="height:14.5px;"></td>`;
    return `<tr>${tds}</tr>`;
  }).join("");

  let hoursHeader = "";
  let minsHeader = "";
  for (let h = 1; h <= 8; h++) {
    hoursHeader += `<th colspan="3">${h}</th>`;
    minsHeader += `<th>15</th><th>30</th><th>45</th>`;
  }

  container.innerHTML = `
    <div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
        <div><h1 style="font-size:16px; margin:0;">مجمع الملك فهد لطباعة المصحف الشريف</h1><div style="font-size:10px; font-weight:bold;">دائرة: الإنتاج</div></div>
        <div style="display:flex; align-items:center; gap:5px; color:#2e5a36; font-weight:bold;"><div style="text-align:left; font-size:8.5px;">رؤية VISION<br><strong style="font-size:13px;">2030</strong></div><div style="width:32px; height:32px; border-radius:50%; border:2px dashed #4a7c59; display:flex; align-items:center; justify-content:center; font-size:8px;">2030</div></div>
      </div>
      <div style="display:flex; justify-content:space-between; border-top:1px solid #333; padding-top:2px; margin-bottom:2px; font-weight:bold;">
        <span>وحدة: الطباعة</span>
        <span>رقم العقد: ....................</span>
      </div>

      <div class="bg-blue-header" style="border:1px solid #333; display:flex; justify-content:space-between; padding:3px 8px; font-size:11px; margin-bottom:3px;">
        <span>تقرير إنتاج الوردية - الطباعة</span>
        <span dir="ltr">SHIFT PRODUCTION REPORT - PRINTING</span>
      </div>

      <div style="display:flex; gap:5px; margin-bottom:4px;">
        <div style="width:58%;">
          <table>
            <tr>
              <th colspan="4" class="bg-olive-dark">الإصدار Edition</th>
              <th colspan="4" class="bg-gray-mid">تصنيف الإصدار Edition Classification</th>
            </tr>
            <tr class="bg-gray-light" style="font-size:8px;">
              <td>كود<br>Code</td><td>نوعه<br>Type</td><td>رقمه<br>No.</td><td>ملزمة<br>Sig.</td>
              <td>وقف</td><td>تسويق</td><td>حجاج</td><td>بدون تحديد</td>
            </tr>
            <tr>
              <td style="height:18px;"></td><td></td><td></td><td style="font-weight:bold;">${sigVal}</td>
              <td></td><td></td><td></td><td></td>
            </tr>
            <tr class="bg-gray-light" style="font-weight:bold; font-size:8.5px;">
              <td colspan="2">الوردية:</td>
              <td colspan="2">صباح A.M <span class="chk-box">${s === 0 ? '✔' : ''}</span></td>
              <td colspan="2">مساء P.M <span class="chk-box">${s === 1 ? '✔' : ''}</span></td>
              <td colspan="2">ليل NIGHT <span class="chk-box">${s === 2 ? '✔' : ''}</span></td>
            </tr>
          </table>
        </div>
        <div style="width:42%;">
          <table>
            <tr><th colspan="2" class="bg-olive-dark" style="height:15px;">السنة</th></tr>
            <tr>
              <td class="bg-gray-light" style="width:32%; font-weight:bold;">اليوم</td>
              <td style="font-weight:bold;">${dayStr} <span style="float:left; padding-left:4px;">DAY</span></td>
            </tr>
            <tr class="bg-green-light">
              <td style="font-weight:bold;">التاريخ</td>
              <td style="font-weight:bold;">${dateStr} <span style="float:left; padding-left:4px;">DATE</span></td>
            </tr>
            <tr>
              <td class="bg-gray-light" style="font-weight:bold;">السرعة</td>
              <td style="text-align:left; padding-left:4px; font-weight:bold;">SPEED</td>
            </tr>
            <tr>
              <td class="bg-gray-light" style="font-weight:bold;">الآلة :SHIFT</td>
              <td style="font-weight:bold; color:#1e3a8a;">${machines[m]} <span style="float:left; padding-left:4px; color:#111;">MACHINE</span></td>
            </tr>
          </table>
        </div>
      </div>

      <div style="display:flex; gap:5px; margin-bottom:4px;">
        <div style="width:58%;">
          <table>
            <thead>
              <tr class="bg-blue-sub" style="font-size:8.5px;">
                <th style="width:8%;">NO</th>
                <th style="width:48%;">الاسم<br>NAME</th>
                <th style="width:22%;">الزمن<br>TIME</th>
                <th style="width:22%;">رقم الكمبيوتر<br>COMP.NO</th>
              </tr>
            </thead>
            <tbody>${workerRowsHtml}</tbody>
          </table>
        </div>
        <div style="width:42%; display:flex; flex-direction:column; gap:3px;">
          <div class="bg-green-light" style="border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold;">
            <div>العداد عند بداية الوردية <span style="color:#1e3a8a;">${startVal ? '(' + startVal + ')' : ''}</span></div>
            <div style="font-size:8px;">START SHIFT COUNTER</div>
          </div>
          <div class="bg-green-light" style="border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold;">
            <div>العداد عند نهاية الوردية <span style="color:#1e3a8a;">${endVal ? '(' + endVal + ')' : ''}</span></div>
            <div style="font-size:8px;">END SHIFT COUNTER</div>
          </div>
          <div class="bg-green-light" style="border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold;">
            <div>إجمالي عدد الملازم المطبوعة <span style="color:#1e3a8a;">${totalVal ? '(' + totalVal + ')' : ''}</span></div>
            <div style="font-size:8px;">TOTAL PRINTED SIG</div>
          </div>
          <div class="bg-green-light" style="border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold;">
            <div>الملازم السليمة <span style="color:#15803d;">${goodVal ? '(' + goodVal + ')' : ''}</span></div>
            <div style="font-size:8px;">GOOD SIG</div>
          </div>
          <div class="bg-pink-light" style="border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold;">
            <div>الملازم التالفة <span style="color:#b91c1c;">${wasteVal ? '(' + wasteVal + ')' : ''}</span></div>
            <div style="font-size:8px;">WASTE SIG</div>
          </div>
        </div>
      </div>

      <table>
        <thead>
          <tr class="bg-gray-mid" style="font-size:7.5px;">
            <th colspan="2" style="width:25%;">الوقت TIME</th>
            ${hoursHeader}
            <th rowspan="2" style="width:5.5%;">التالف</th>
            <th rowspan="2" style="width:6.5%;">المجموع</th>
          </tr>
          <tr class="bg-gray-light" style="font-size:7px;">
            <th style="width:12.5%;">البيان</th><th style="width:12.5%;">Operation</th>
            ${minsHeader}
          </tr>
        </thead>
        <tbody>${opsHtml}</tbody>
        <tfoot>
          <tr class="bg-gray-mid" style="font-weight:bold; font-size:8px;">
            <td colspan="26" style="text-align:left; padding-left:10px;">المجموع</td>
            <td>${wasteVal}</td><td>${totalVal}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div>
      <div class="bg-blue-header" style="border:1px solid #333; border-bottom:none; text-align:center; padding:2px; margin-top:3px; font-size:9.5px;">
        ملاحظات REMARKS
      </div>
      <table>
        <tr><td style="height:28px; background:#f4f6f8; text-align:right; padding:3px 6px; font-size:8.5px; font-weight:bold;">${fullRemarks}</td></tr>
        <tr><td style="height:14px; background:#f4f6f8;"></td></tr>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:10px; padding:0 15px; font-weight:bold; font-size:10px;">
        <div>قائد الآلة &nbsp; Operator</div>
        <div>رئيس القسم &nbsp; Section Head</div>
        <div>رئيس وحدة الطباعة &nbsp; Printing Unit Manager</div>
      </div>
    </div>
  `;
};

