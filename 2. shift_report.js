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

  modal.style.cssText = "position:fixed; inset:0; background:#cbd5e1 !important; z-index:999999; overflow-y:auto; display:flex; flex-direction:column; align-items:center; padding:8px;";

  let styleEl = document.getElementById("officialReportPrintStyle");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "officialReportPrintStyle";
    styleEl.textContent = `
      #officialShiftReportModal, #officialShiftReportModal * {
        box-sizing: border-box !important;
        font-family: 'Segoe UI', Tahoma, Arial, sans-serif !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        filter: none !important;
      }
      .rep-toolbar {
        width: 100%; max-width: 210mm; background: #1e293b !important; color: #fff !important;
        padding: 8px 12px; border-radius: 8px; margin-bottom: 8px;
        display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center;
      }
      .rep-toolbar select, .rep-toolbar button {
        padding: 6px 12px; border-radius: 6px; border: none; font-weight: bold; font-size: 13px; cursor: pointer;
      }
      .rep-a4-sheet {
        width: 210mm; height: 288mm; background: #ffffff !important; color: #111111 !important;
        padding: 5mm 6mm; box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        display: flex; flex-direction: column; justify-content: space-between; font-size: 9px; direction: rtl;
      }
      .rep-a4-sheet table { width: 100%; border-collapse: collapse; table-layout: fixed; background: #ffffff !important; }
      .rep-a4-sheet th, .rep-a4-sheet td {
        border: 1px solid #333333 !important; text-align: center; vertical-align: middle;
        padding: 1px 2px; overflow: hidden; color: #111111 !important;
      }
      .bg-white-cell  { background-color: #ffffff !important; }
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
      .chk-box {
        display: inline-block; width: 11px; height: 11px; border: 1px solid #111 !important;
        background: #ffffff !important; color: #111111 !important; text-align: center; line-height: 10px; font-weight: bold; font-size: 9px; vertical-align: middle; margin: 0 3px;
      }
      @media print {
        @page { size: A4 portrait; margin: 0 !important; }
        html, body {
          width: 210mm !important; height: 292mm !important; max-height: 292mm !important;
          margin: 0 !important; padding: 0 !important; overflow: hidden !important; background: #ffffff !important;
        }
        body > *:not(#officialShiftReportModal) { display: none !important; }
        #officialShiftReportModal {
          position: static !important; width: 210mm !important; height: 290mm !important;
          padding: 0 !important; margin: 0 !important; background: #ffffff !important; overflow: hidden !important;
        }
        .rep-toolbar { display: none !important; }
        .rep-a4-sheet {
          width: 210mm !important; height: 288mm !important; max-height: 288mm !important;
          box-shadow: none !important; margin: 0 !important; padding: 4mm 6mm !important;
          page-break-inside: avoid !important; page-break-after: avoid !important;
        }
      }
    `;
    document.head.appendChild(styleEl);
// إضافة تنسيق الشاشة الكاملة للكمبيوتر واللابتوب بأمان دون لمس الأكواد الأصلية
(function() {
  const fullScreenStyle = document.createElement("style");
  fullScreenStyle.textContent = `
    html, body, #app, .app-container, .container, main {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    @media screen and (min-width: 768px) {
      #officialA4Container {
        width: 96% !important;
        max-width: 1400px !important;
        margin: 15px auto !important;
        padding: 20px !important;
      }
      #officialA4Container table {
        width: 100% !important;
      }
    }
    @media print {
      #officialA4Container {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
      }
    }
  `;
  document.head.appendChild(fullScreenStyle);
})();

  }

  const machineOpts = machines.map((name, i) => '<option value="' + i + '"' + (i == selectedMachine ? ' selected' : '') + '>' + name + '</option>').join("");
  modal.innerHTML = [
    '<div class="rep-toolbar">',
      '<div style="display:flex; gap:6px; align-items:center;">',
        '<select id="repMachineSel" onchange="refreshOfficialReportSheet()">' + machineOpts + '</select>',
        '<select id="repShiftSel" onchange="refreshOfficialReportSheet()">',
          '<option value="0"' + (selectedShift == 0 ? ' selected' : '') + '>صباح A.M</option>',
          '<option value="1"' + (selectedShift == 1 ? ' selected' : '') + '>مساء P.M</option>',
          '<option value="2"' + (selectedShift == 2 ? ' selected' : '') + '>ليل NIGHT</option>',
        '</select>',
      '</div>',
      '<div style="display:flex; gap:8px;">',
        '<button onclick="window.print()" style="background:#16a34a !important; color:#fff !important;">🖨️ حفظ PDF / طباعة</button>',
        '<button onclick="document.getElementById(\'officialShiftReportModal\').remove()" style="background:#dc2626 !important; color:#fff !important;">✖ إغلاق</button>',
      '</div>',
    '</div>',
    '<div id="officialA4Container" class="rep-a4-sheet"></div>'
  ].join("");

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
      const list = appState.schedule["m" + m + "_s" + s + "_" + k] || new Array();
      list.forEach(emp => workers.push({ name: emp.name, comp: emp.comp, hours: "8 ساعات" }));
    });
  }

  let workerRowsHtml = "";
  for (let i = 0; i < 12; i++) {
    const w = workers[i] || { name: "", comp: "", hours: "" };
    workerRowsHtml += '<tr>' +
      '<td class="bg-olive-dark" style="height:14px; font-size:8px;">' + (i + 1) + '</td>' +
      '<td class="bg-white-cell" style="font-weight:bold; font-size:8px;">' + w.name + '</td>' +
      '<td class="bg-white-cell" style="font-weight:bold; font-size:7.5px;">' + w.hours + '</td>' +
      '<td class="bg-white-cell" style="font-weight:bold; font-size:8px;">' + w.comp + '</td>' +
    '</tr>';
  }

  const hoursRemarks = workers.length > 0 ? "دوام الطاقم: " + workers.map(w => w.name + " (" + w.hours + ")").join(" - ") : "";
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
  container.innerHTML = "";

  function el(tag, css, text, cls) {
    const node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (text !== undefined && text !== null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  const topWrap = el("div");

  // 1. الترويسة العليا
  const hdr = el("div", "display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;");
  const titleBox = el("div");
  titleBox.appendChild(el("div", "font-size:16px; font-weight:bold;", "مجمع الملك فهد لطباعة المصحف الشريف"));
  titleBox.appendChild(el("div", "font-size:10px; font-weight:bold;", "دائرة: الإنتاج"));
  hdr.appendChild(titleBox);

  const visBox = el("div", "display:flex; align-items:center; gap:5px; color:#2e5a36; font-weight:bold;");
  const visTxt = el("div", "text-align:left; font-size:8.5px;");
  visTxt.innerHTML = "رؤية VISION<br><strong style='font-size:13px;'>2030</strong>";
  visBox.appendChild(visTxt);
  visBox.appendChild(el("div", "width:32px; height:32px; border-radius:50%; border:2px dashed #4a7c59; display:flex; align-items:center; justify-content:center; font-size:8px;", "2030"));
  hdr.appendChild(visBox);
  topWrap.appendChild(hdr);

  // 2. شريط الوحدة ورقم العقد
  const subBar = el("div", "display:flex; justify-content:space-between; border-top:1px solid #444; padding-top:2px; margin-bottom:2px; font-weight:bold;");
  subBar.appendChild(el("span", "", "وحدة: الطباعة"));
  subBar.appendChild(el("span", "", "رقم العقد: ...................."));
  topWrap.appendChild(subBar);

  // 3. شريط العنوان الأزرق
  const titleBar = el("div", "border:1px solid #333; display:flex; justify-content:space-between; padding:3px 8px; font-size:11px; margin-bottom:3px;", "", "bg-blue-header");
  titleBar.appendChild(el("span", "", "تقرير إنتاج الوردية - الطباعة"));
  const enTitle = el("span", "", "SHIFT PRODUCTION REPORT - PRINTING");
  enTitle.dir = "ltr";
  titleBar.appendChild(enTitle);
  topWrap.appendChild(titleBar);

  // 4. الشبكة العلوية: الإصدار (يمين) والتاريخ (يسار)
  const topGrid = el("div", "display:flex; gap:5px; margin-bottom:3px;");

  // جدول الإصدار
  const edWrap = el("div", "width:58%;");
  const edTbl = el("table");
  const edR1 = el("tr");
  const edTh1 = el("th", "", "الإصدار Edition", "bg-olive-dark"); edTh1.colSpan = 4;
  const edTh2 = el("th", "", "تصنيف الإصدار Edition Classification", "bg-gray-mid"); edTh2.colSpan = 4;
  edR1.append(edTh1, edTh2);
  edTbl.appendChild(edR1);

  const edR2 = el("tr", "font-size:7.5px;", "", "bg-gray-light");
  ["كود Code", "نوعه Type", "رقمه No.", "ملزمة Sig.", "وقف", "تسويق", "حجاج", "بدون تحديد"].forEach(t => {
    edR2.appendChild(el("td", "", t));
  });
  edTbl.appendChild(edR2);

  const edR3 = el("tr");
  for (let i = 0; i < 8; i++) {
    edR3.appendChild(el("td", "height:16px; font-weight:bold;", i === 3 ? sigVal : "", "bg-white-cell"));
  }
  edTbl.appendChild(edR3);
  edWrap.appendChild(edTbl);
  topGrid.appendChild(edWrap);

  // جدول اليوم والتاريخ والسرعة
  const dtWrap = el("div", "width:42%;");
  const dtTbl = el("table");
  const dtR1 = el("tr");
  const dtTh = el("th", "height:14px;", "السنة", "bg-olive-dark"); dtTh.colSpan = 2;
  dtR1.appendChild(dtTh);
  dtTbl.appendChild(dtR1);

  const infoRows = [
    { ar: "اليوم", val: dayStr, en: "DAY", cls: "" },
    { ar: "التاريخ", val: dateStr, en: "DATE", cls: "bg-green-light" },
    { ar: "السرعة", val: "", en: "SPEED", cls: "" }
  ];
  infoRows.forEach(ir => {
    const tr = el("tr", "", "", ir.cls);
    tr.appendChild(el("td", "width:30%; font-weight:bold;", ir.ar, ir.cls || "bg-gray-light"));
    const td2 = el("td", "font-weight:bold;", "", ir.cls || "bg-white-cell");
    td2.appendChild(el("span", "", ir.val));
    td2.appendChild(el("span", "float:left; padding-left:4px;", ir.en));
    tr.appendChild(td2);
    dtTbl.appendChild(tr);
  });
  dtWrap.appendChild(dtTbl);
  topGrid.appendChild(dtWrap);
  topWrap.appendChild(topGrid);

  // 5. شريط الوردية والآلة بعرض الصفحة الكامل (مطابق للورقة الأصلية)
  const shiftTbl = el("table", "margin-bottom:3px;");
  const shTr = el("tr", "font-weight:bold; font-size:8.5px;", "", "bg-gray-light");
  shTr.appendChild(el("td", "width:10%;", "الوردية:"));
  const shiftsArr = [
    { label: "صباح A.M", idx: 0 },
    { label: "مساء P.M", idx: 1 },
    { label: "ليل NIGHT", idx: 2 }
  ];
  shiftsArr.forEach(sh => {
    const td = el("td", "width:16%;");
    td.appendChild(document.createTextNode(sh.label + " "));
    td.appendChild(el("span", "", s === sh.idx ? "✔" : "", "chk-box"));
    shTr.appendChild(td);
  });
  shTr.appendChild(el("td", "width:14%;", "الآلة :SHIFT"));
  const machTd = el("td", "width:28%; font-weight:bold;");
  machTd.appendChild(el("span", "color:#1e3a8a;", machines[m]));
  machTd.appendChild(el("span", "float:left; padding-left:4px;", "MACHINE"));
  shTr.appendChild(machTd);
  shiftTbl.appendChild(shTr);
  topWrap.appendChild(shiftTbl);

  // 6. القسم الأوسط: جدول العمال (يمين) والعدادات (يسار)
  const midGrid = el("div", "display:flex; gap:5px; margin-bottom:3px;");
  const wWrap = el("div", "width:58%;");
  const wTbl = el("table");
  const wHead = el("tr", "font-size:8px;", "", "bg-blue-sub");
  [
    { t: "NO", w: "8%" },
    { t: "الاسم NAME", w: "48%" },
    { t: "الزمن TIME", w: "22%" },
    { t: "رقم الكمبيوتر COMP.NO", w: "22%" }
  ].forEach(col => {
    wHead.appendChild(el("th", "width:" + col.w + "; height:20px;", col.t));
  });
  wTbl.appendChild(wHead);

  for (let i = 0; i < 12; i++) {
    const w = workers[i] || { name: "", comp: "", hours: "" };
    const tr = el("tr");
    tr.appendChild(el("td", "height:13.5px; font-size:8px;", String(i + 1), "bg-olive-dark"));
    tr.appendChild(el("td", "font-weight:bold; font-size:8px;", w.name, "bg-white-cell"));
    tr.appendChild(el("td", "font-weight:bold; font-size:7.5px;", w.hours, "bg-white-cell"));
    tr.appendChild(el("td", "font-weight:bold; font-size:8px;", w.comp, "bg-white-cell"));
    wTbl.appendChild(tr);
  }
  wWrap.appendChild(wTbl);
  midGrid.appendChild(wWrap);

  const cWrap = el("div", "width:42%; display:flex; flex-direction:column; gap:3px;");
  const counters = [
    { ar: "العداد عند بداية الوردية", en: "START SHIFT COUNTER", val: startVal, cls: "bg-green-light" },
    { ar: "العداد عند نهاية الوردية", en: "END SHIFT COUNTER", val: endVal, cls: "bg-green-light" },
    { ar: "إجمالي عدد الملازم المطبوعة", en: "TOTAL PRINTED SIG", val: totalVal, cls: "bg-green-light" },
    { ar: "الملازم السليمة", en: "GOOD SIG", val: goodVal, cls: "bg-green-light" },
    { ar: "الملازم التالفة", en: "WASTE SIG", val: wasteVal, cls: "bg-pink-light" }
  ];
  counters.forEach(cnt => {
    const box = el("div", "border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold; font-size:8.5px;", "", cnt.cls);
    box.appendChild(el("div", "", cnt.ar + (cnt.val ? " (" + cnt.val + ")" : "")));
    box.appendChild(el("div", "font-size:7.5px;", cnt.en));
    cWrap.appendChild(box);
  });
  midGrid.appendChild(cWrap);
  topWrap.appendChild(midGrid);

  // 7. جدول الساعات والأعطال (8 ساعات × 3 أرباع ساعة)
  const opTbl = el("table");
  const opHead1 = el("tr", "font-size:7.5px;", "", "bg-gray-mid");
  const thTime = el("th", "width:25%;", "الوقت TIME"); thTime.colSpan = 2;
  opHead1.appendChild(thTime);
  for (let h = 1; h <= 8; h++) {
    const thH = el("th", "", String(h)); thH.colSpan = 3;
    opHead1.appendChild(thH);
  }
  const thWaste = el("th", "width:5.5%;", "التالف"); thWaste.rowSpan = 2;
  const thTot = el("th", "width:6.5%;", "المجموع"); thTot.rowSpan = 2;
  opHead1.append(thWaste, thTot);
  opTbl.appendChild(opHead1);

  const opHead2 = el("tr", "font-size:6.5px;", "", "bg-gray-light");
  opHead2.appendChild(el("th", "width:12.5%;", "البيان"));
  opHead2.appendChild(el("th", "width:12.5%;", "Operation"));
  for (let h = 1; h <= 8; h++) {
    ["15", "30", "45"].forEach(mn => opHead2.appendChild(el("th", "", mn)));
  }
  opTbl.appendChild(opHead2);

  ops.forEach(r => {
    const tr = el("tr");
    tr.appendChild(el("td", "text-align:right; padding-right:4px; font-weight:bold; font-size:7.5px; height:13px;", r.ar, r.cls));
    tr.appendChild(el("td", "text-align:left; padding-left:4px; font-weight:bold; font-size:7px;", r.en, r.cls));
    for (let c = 0; c < 26; c++) {
      tr.appendChild(el("td", "height:13px;", "", r.cls));
    }
    opTbl.appendChild(tr);
  });

  const opFoot = el("tr", "font-weight:bold; font-size:8px;", "", "bg-gray-mid");
  const tdSumLabel = el("td", "text-align:left; padding-left:10px;", "المجموع"); tdSumLabel.colSpan = 26;
  opFoot.append(tdSumLabel, el("td", "", wasteVal), el("td", "", totalVal));
  opTbl.appendChild(opFoot);
  topWrap.appendChild(opTbl);
  container.appendChild(topWrap);

  // 8. الملاحظات والتواقيع السفلية
  const botWrap = el("div");
  botWrap.appendChild(el("div", "border:1px solid #333; border-bottom:none; text-align:center; padding:2px; margin-top:3px; font-size:9.5px;", "ملاحظات REMARKS", "bg-blue-header"));
  const remTbl = el("table");
  const remTr1 = el("tr");
  remTr1.appendChild(el("td", "height:22px; background:#f4f6f8 !important; text-align:right; padding:2px 6px; font-weight:bold; font-size:8px;", fullRemarks));
  const remTr2 = el("tr");
  remTr2.appendChild(el("td", "height:12px; background:#f4f6f8 !important;", ""));
  remTbl.append(remTr1, remTr2);
  botWrap.appendChild(remTbl);

  const sigRow = el("div", "display:flex; justify-content:space-between; margin-top:8px; padding:0 15px; font-weight:bold; font-size:10px;");
  sigRow.appendChild(el("div", "", "قائد الآلة   Operator"));
  sigRow.appendChild(el("div", "", "رئيس القسم   Section Head"));
  sigRow.appendChild(el("div", "", "رئيس وحدة الطباعة   Printing Unit Manager"));
  botWrap.appendChild(sigRow);

  container.appendChild(botWrap);
};
const fullScreenStyle = document.createElement("style");
fullScreenStyle.textContent = "html, body, #app, .app-container, .container, main { width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; } @media screen and (min-width: 768px) { #officialA4Container { width: 96% !important; max-width: 1400px !important; margin: 15px auto !important; padding: 20px !important; } #officialA4Container table { width: 100% !important; } } @media print { #officialA4Container { width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; } }";
document.head.appendChild(fullScreenStyle);

  
