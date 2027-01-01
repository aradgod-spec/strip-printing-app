// ============================================================================
// ملف shift_report.js — الجزء 1 من 5
// ============================================================================

const officialOpsList = [
  { ar: "بداية التشغيل", en: "Start Shift", cls: "c-grn-d" },
  { ar: "نهاية التشغيل", en: "Finish Shift", cls: "c-gry-l" },
  { ar: "تغيير بليت", en: "Plate Change", cls: "c-blu-r" },
  { ar: "انتظار مراقبة", en: "Wait Q.C", cls: "c-grn-r" },
  { ar: "عمل رتوش", en: "Retouch", cls: "c-gry-l" },
  { ar: "انتظار بليت", en: "Plate Wait", cls: "c-grn-r" },
  { ar: "تغيير بلانشية", en: "Blanket Change", cls: "c-grn-d" },
  { ar: "عطل ميكانيكي", en: "Mech. Stop", cls: "c-yel-r" },
  { ar: "عطل كهربائي", en: "Elec. Stop", cls: "c-grn-d" },
  { ar: "انقطاع ورقي", en: "Paper Break", cls: "c-pnk-r" },
  { ar: "طباعة", en: "Print", cls: "c-blue-s" },
  { ar: "تضبيط آلة", en: "Press Adjust", cls: "c-grn-r" },
  { ar: "تمسيح بلانشية", en: "Clen Blanket", cls: "c-gry-l" },
  { ar: "تغيير ملزمة", en: "Chang Sig", cls: "c-grn-r" },
  { ar: "سحب بروفة", en: "Proof", cls: "c-yel-r" },
  { ar: "نظافة / صيانة", en: "Cleaning", cls: "c-grn-r" },
  { ar: "أخرى", en: "Others", cls: "c-grn-d" }
];

window.isLeaderOfficialSheetMode = false;
let fbState = {
  viewMode: "summary",
  machineIdx: 0,
  shiftIdx: 0,
  pageIdx: 0
};

(function injectOfficialAndNotebookCss() {
  if (document.getElementById("officialCleanCss")) return;
  const css = document.createElement("style");
  css.id = "officialCleanCss";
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
      padding: 1px 2px !important; color: #111111 !important; overflow: hidden !important; position: relative !important;
    }
    #officialInlinePaper input {
      width: 100% !important; height: 100% !important; min-height: 14px !important;
      border: none !important; background: transparent !important; color: #111111 !important;
      font-weight: bold !important; text-align: center !important; font-size: 8.5px !important;
      padding: 0 2px !important; margin: 0 !important; outline: none !important;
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
    #officialInlinePaper td.q-red-on {
      background-image: linear-gradient(to bottom, transparent calc(50% - 2.5px), #dc2626 calc(50% - 2.5px), #dc2626 calc(50% + 2.5px), transparent calc(50% + 2.5px)) !important;
    }
    .pd-readonly-lock input, .pd-readonly-lock textarea, .pd-readonly-lock select {
      pointer-events: none !important; user-select: none !important; -webkit-user-select: none !important;
    }
    .pd-readonly-lock button { pointer-events: none !important; }
    .pd-readonly-lock #officialOpsGrid td { pointer-events: none !important; cursor: default !important; }
    .pd-summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-top: 10px; }
    .pd-sum-card {
      background: #ffffff; color: #0f172a; border: 1.5px solid #cbd5e1; border-right: 5px solid #0f2537;
      border-radius: 12px; padding: 14px; box-shadow: 0 4px 12px rgba(15,37,55,0.08);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
    }
    .pd-kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; text-align: center; }
    .pd-kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 4px; }
    .pd-kpi small { display: block; font-size: 0.72rem; color: #64748b; }
    .pd-kpi strong { font-size: 0.92rem; color: #0f2537; }
    .pd-open-book-btn {
      width: 100%; background: #0f2537; color: #fff; border: none; padding: 10px;
      border-radius: 8px; font-weight: 800; font-size: 0.88rem; cursor: pointer;
    }
    .pd-open-book-btn:hover { background: #108959; }
    .nb-shell { background: #0f2537; padding: 12px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); margin-top: 8px; }
    .nb-spread {
      display: grid; grid-template-columns: 0.75fr 1.25fr; background: #fcfbf7;
      border-radius: 12px; position: relative; overflow: hidden; min-height: 460px; color: #0f172a;
    }
    .nb-spread::after {
      content: ""; position: absolute; top: 0; bottom: 0; right: 37.5%; width: 12px; transform: translateX(50%);
      background: repeating-linear-gradient(to bottom, transparent 0px, transparent 14px, #94a3b8 14px, #475569 20px, transparent 20px, transparent 32px);
      pointer-events: none;
    }
    .nb-page-right { padding: 18px; border-left: 1px solid #e2ddd2; display: flex; flex-direction: column; justify-content: space-between; }
    .nb-page-left { padding: 16px; display: flex; flex-direction: column; justify-content: space-between; overflow-x: auto; }
    .nb-cover-card {
      border: 2px solid #0f2537; border-radius: 12px; padding: 16px; text-align: center;
      background: linear-gradient(145deg, #ffffff, #f3efe6); margin: auto 0;
    }
    @media screen and (max-width: 820px) {
      #officialInlinePaper { zoom: 0.46; }
      .nb-spread { grid-template-columns: 1fr; }
      .nb-spread::after { display: none; }
      .nb-page-right { border-left: none; border-bottom: 2px dashed #cbd5e1; padding: 14px; }
      .nb-page-left { padding: 10px; }
    }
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
})();

function mk(tag, cssTxt, txt, cls) {
  const e = document.createElement(tag);
  if (cssTxt) e.style.cssText = cssTxt;
  if (txt !== undefined) e.textContent = txt;
  if (cls) e.className = cls;
  return e;
}
// --- نهاية الجزء 1 من 5 ---
// ============================================================================
// ملف shift_report.js — الجزء 2 من 5
// ============================================================================

window.renderShiftReportForm = function (customHost, optMachine, optShift, snapshotData, isReadOnly) {
  const box = customHost || document.getElementById("shiftReportContainer");
  if (!box) return;
  box.innerHTML = "";

  const mIdx = optMachine !== undefined ? optMachine : (typeof currentMachine !== "undefined" ? currentMachine : 0);
  const sIdx = optShift !== undefined ? optShift : (typeof currentShift !== "undefined" ? currentShift : 0);
  const mList = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

  if (!isReadOnly) {
    const bar = mk("div", "display:flex; flex-wrap:wrap; gap:6px; background:#1e293b; color:#fff; padding:8px; border-radius:8px; margin-bottom:6px; justify-content:space-between; align-items:center;");
    const leftGrp = mk("div", "display:flex; gap:6px; align-items:center;");
    const backBtn = mk("button", "background:#475569; color:#fff; border:none; padding:5px 10px; border-radius:5px; font-weight:bold; cursor:pointer;", "→ رجوع");
    backBtn.type = "button";
    backBtn.onclick = () => {
      window.isLeaderOfficialSheetMode = false;
      if (typeof openView === "function") openView("leaderView");
    };

    const mSel = mk("select", "padding:5px; border-radius:5px; font-weight:bold; background:#fff; color:#111;");
    mSel.id = "srMachine";
    mList.forEach((n, i) => { const o = mk("option", "", n); o.value = i; mSel.appendChild(o); });

    const sSel = mk("select", "padding:5px; border-radius:5px; font-weight:bold; background:#fff; color:#111;");
    sSel.id = "srShift";
    ["صباح A.M", "مساء P.M", "ليل NIGHT"].forEach((n, i) => { const o = mk("option", "", n); o.value = i; sSel.appendChild(o); });

    mSel.value = String(mIdx);
    sSel.value = String(sIdx);
    mSel.onchange = sSel.onchange = () => {
      window.autoFillCrew();
      restoreQuarterUpdateDraft();
    };
    leftGrp.append(backBtn, mSel, sSel);

    const pBtn = mk("button", "background:#16a34a; color:#fff; border:none; padding:6px 12px; border-radius:5px; font-weight:bold; cursor:pointer;", "🖨️ حفظ PDF (A4)");
    pBtn.type = "button";
    pBtn.onclick = () => window.print();
    bar.append(leftGrp, pBtn);
    box.appendChild(bar);
  }

  const wrap = mk("div", "", "", "off-wrap" + (isReadOnly ? " pd-readonly-lock" : ""));
  const paper = mk("div");
  paper.id = "officialInlinePaper";
  const topPart = mk("div");

  const hdr = mk("div", "display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;");
  const rTitle = mk("div");
  rTitle.append(
    mk("div", "font-size:15px; font-weight:bold;", "مجمع الملك فهد لطباعة المصحف الشريف"),
    mk("div", "font-size:9.5px; font-weight:bold;", "دائرة: الإنتاج")
  );
  const lVis = mk("div", "display:flex; align-items:center; gap:5px; color:#2e5a36; font-weight:bold;");
  lVis.append(
    mk("div", "font-size:9px;", "رؤية VISION 2030"),
    mk("div", "width:30px; height:30px; border-radius:50% !important; border:2px dashed #4a7c59; display:flex; align-items:center; justify-content:center; font-size:8px;", "2030")
  );
  hdr.append(rTitle, lVis);

  const sub = mk("div", "display:flex; justify-content:space-between; border-top:1px solid #444; padding-top:2px; margin-bottom:2px; font-weight:bold;");
  sub.append(mk("span", "", "وحدة: الطباعة"), mk("span", "", "رقم العقد: ...................."));

  const tBar = mk("div", "border:1px solid #333; display:flex; justify-content:space-between; padding:2px 8px; font-size:10.5px; margin-bottom:3px;", "", "c-blue-h");
  const enSpan = mk("span", "", "SHIFT PRODUCTION REPORT - PRINTING");
  enSpan.dir = "ltr";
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
  const dtR1 = mk("tr");
  const thYr = mk("th", "height:14px;", "السنة", "c-olive"); thYr.colSpan = 2;
  dtR1.appendChild(thYr);
  dtTbl.appendChild(dtR1);
  const initialDate = snapshotData?.date || window.getLocalDateKey();
  const initialWeekday = new Date(`${initialDate}T12:00:00`).toLocaleDateString("ar-SA", { weekday: "long" });
  [
    { ar: "اليوم", en: "DAY", id: "srDay", val: initialWeekday, cls: "c-wht" },
    { ar: "التاريخ", en: "DATE", id: "srDate", val: initialDate, cls: "c-grn-l" },
    { ar: "السرعة", en: "SPEED", id: "srSpeed", val: "", cls: "c-wht" }
  ].forEach(r => {
    const tr = mk("tr", "", "", r.cls);
    tr.appendChild(mk("td", "width:30%; font-weight:bold; height:16px;", r.ar, r.cls === "c-grn-l" ? "c-grn-l" : "c-gry-l"));
    const wrapTd = mk("td", "", "", r.cls);
    const inner = mk("div", "display:flex; justify-content:space-between; align-items:center;");
    const inp = mk("input", "width:70% !important;");
    inp.id = r.id;
    inp.value = r.val;
    if (r.id === "srDate") {
      inp.type = "date";
      inp.onchange = () => {
        const dayInput = paper.querySelector("#srDay");
        if (dayInput && inp.value) {
          dayInput.value = new Date(`${inp.value}T12:00:00`).toLocaleDateString("ar-SA", { weekday: "long" });
        }
        if (!isReadOnly) window.saveQuarterUpdateDraft(true);
      };
    }
    inner.append(inp, mk("span", "font-weight:bold; padding-left:4px;", r.en));
    wrapTd.appendChild(inner); tr.appendChild(wrapTd); dtTbl.appendChild(tr);
  });
  g1.append(edTbl, dtTbl);
  topPart.appendChild(g1);
// --- نهاية الجزء 2 من 5 ---
// ============================================================================
// ملف shift_report.js — الجزء 3 من 5
// ============================================================================

  const shTbl = mk("table", "margin-bottom:3px !important;");
  const shTr = mk("tr", "font-weight:bold; font-size:8.5px; height:17px;", "", "c-gry-l");
  shTr.appendChild(mk("td", "width:10%;", "الوردية:"));
  ["صباح A.M", "مساء P.M", "ليل NIGHT"].forEach((lbl, idx) => {
    const td = mk("td", "width:16%;");
    const sp = mk("span", "", "", "off-chk"); sp.id = "offChk" + idx;
    if (idx === sIdx) sp.textContent = "✔";
    td.append(document.createTextNode(lbl + " "), sp);
    shTr.appendChild(td);
  });
  shTr.appendChild(mk("td", "width:14%;", "الآلة :SHIFT"));
  const mTd = mk("td", "width:28%; font-weight:bold;", "", "c-wht");
  const mLbl = mk("span", "color:#1e3a8a;", mList[mIdx] || ""); mLbl.id = "offMachLbl";
  mTd.append(mLbl, mk("span", "float:left; padding-left:4px;", "MACHINE"));
  shTr.appendChild(mTd);
  shTbl.appendChild(shTr);
  topPart.appendChild(shTbl);

  const g2 = mk("div", "display:flex; gap:4px; margin-bottom:3px;");
  const wTbl = mk("table", "width:58% !important;");
  const wHd = mk("tr", "font-size:8px;", "", "c-blue-s");
  [{ t: "NO", w: "8%" }, { t: "الاسم NAME", w: "48%" }, { t: "الزمن TIME", w: "22%" }, { t: "رقم الكمبيوتر COMP.NO", w: "22%" }].forEach(c => {
    wHd.appendChild(mk("th", "width:" + c.w + "; height:18px;", c.t));
  });
  const wBd = mk("tbody"); wBd.id = "offCrewBody";
  wTbl.append(wHd, wBd);

  const cntCol = mk("div", "width:42%; display:flex; flex-direction:column; gap:2px;");
  [
    { ar: "العداد عند بداية الوردية", en: "START SHIFT COUNTER", id: "srStart", cls: "c-grn-l", isInp: true },
    { ar: "العداد عند نهاية الوردية", en: "END SHIFT COUNTER", id: "srEnd", cls: "c-grn-l", isInp: true },
    { ar: "إجمالي عدد الملازم المطبوعة", en: "TOTAL PRINTED SIG", id: "srTotal", cls: "c-grn-l", isInp: false },
    { ar: "الملازم السليمة", en: "GOOD SIG", id: "srGood", cls: "c-grn-l", isInp: false },
    { ar: "الملازم التالفة", en: "WASTE SIG", id: "srWaste", cls: "c-pnk-l", isInp: true }
  ].forEach(c => {
    const b = mk("div", "border:1px solid #333; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; font-weight:bold; font-size:8.5px;", "", c.cls);
    const row1 = mk("div", "display:flex; align-items:center; gap:4px;");
    row1.appendChild(mk("span", "", c.ar));
    if (c.isInp) {
      const inp = mk("input", "width:70px !important; border-bottom:1px solid #333 !important; color:#1e3a8a !important;");
      inp.type = "number"; inp.id = c.id; inp.placeholder = "0";
      inp.oninput = () => { window.calcShiftSigs(); if (!isReadOnly) saveQuarterUpdateDraft(true); };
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

  officialOpsList.forEach(st => {
    const tr = mk("tr");
    tr.append(
      mk("td", "text-align:right; padding-right:4px; font-weight:bold; font-size:7.5px; height:13.5px;", st.ar, st.cls),
      mk("td", "text-align:left; padding-left:4px; font-weight:bold; font-size:7px;", st.en, st.cls)
    );
    for (let q = 0; q < 24; q++) {
      const td = mk("td", "cursor:pointer; height:13.5px;", "", st.cls);
      if (!isReadOnly) {
        td.onclick = function () {
          this.classList.toggle("q-red-on");
          updateOfficialRowSum(tr);
          saveQuarterUpdateDraft(true);
        };
      }
      tr.appendChild(td);
    }
    const wTd = mk("td", "", "", st.cls);
    wTd.appendChild(mk("input", "font-size:7px;"));
    tr.append(wTd, mk("td", "font-weight:bold; font-size:7.5px;", "", st.cls));
    opTbl.appendChild(tr);
  });

  const opFt = mk("tr", "font-weight:bold; font-size:8px;", "", "c-gry-m");
  const tdSum = mk("td", "text-align:left; padding-left:10px;", "المجموع"); tdSum.colSpan = 26;
  const ftWaste = mk("td", "", "");
  const ftHours = mk("td", "", ""); ftHours.id = "offGrandHoursCell";
  opFt.append(tdSum, ftWaste, ftHours);
  opTbl.appendChild(opFt);
  topPart.appendChild(opTbl);
  paper.appendChild(topPart);
// --- نهاية الجزء 3 من 5 ---
// ============================================================================
// ملف shift_report.js — الجزء 4 من 5
// ============================================================================

  const botPart = mk("div");
  botPart.appendChild(mk("div", "border:1px solid #333; border-bottom:none; text-align:center; padding:2px; margin-top:3px; font-size:9.5px;", "ملاحظات REMARKS", "c-blue-h"));
  const remTbl = mk("table");
  const remR1 = mk("tr");
  const remTd = mk("td", "height:22px;", "", "c-gry-l");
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

  if (snapshotData) {
    applySnapshotToOfficialPaper(paper, snapshotData);
  } else {
    window.autoFillCrew();
  }

  if (!isReadOnly) {
    const actions = mk("div", "display:flex; flex-direction:column; gap:8px; margin-top:10px;");
    const saveQBtn = mk("button", "width:100%; background:#0284c7; color:#fff; border:none; padding:11px; border-radius:8px; font-weight:bold; font-size:0.9rem; cursor:pointer;", "⏱️ حفظ التحديث (كل ربع ساعة / استكمال لاحقاً)");
    saveQBtn.type = "button";
    saveQBtn.onclick = () => saveQuarterUpdateDraft(false);

    const sendProdBtn = mk("button", "width:100%; background:#15803d; color:#fff; border:none; padding:11px; border-radius:8px; font-weight:bold; font-size:0.9rem; cursor:pointer;", "🏭 إرسال التقرير إلى دائرة الإنتاج (دفتر الإنتاج اليومي 🔒)");
    sendProdBtn.type = "button";
    sendProdBtn.onclick = () => sendOfficialSheetToDailyBook();

    const clearBtn = mk("button", "width:100%; background:#dc2626; color:#fff; border:none; padding:11px; border-radius:8px; font-weight:bold; font-size:0.9rem; cursor:pointer;", "🗑️ مسح التقرير للكتابة من جديد");
    clearBtn.type = "button";
    clearBtn.onclick = () => clearOfficialShiftReportDraft();

    actions.append(saveQBtn, sendProdBtn, clearBtn);
    box.appendChild(actions);
  }
};

function updateOfficialRowSum(tr) {
  let cnt = 0;
  for (let c = 2; c <= 25; c++) {
    if (tr.cells[c] && tr.cells[c].classList.contains("q-red-on")) cnt++;
  }
  const sumTd = tr.cells[27];
  if (sumTd) {
    sumTd.textContent = cnt > 0 ? (Math.floor(cnt / 4) + ":" + ((cnt % 4) * 15 || "00")) : "";
  }
  const grid = document.getElementById("officialOpsGrid");
    if (grid && grid.rows) {
    let grand = 0;
        Array.from(grid.rows).forEach(r => {
      for (let c = 2; c <= 25; c++) {
        if (r.cells[c] && r.cells[c].classList.contains("q-red-on")) grand++;
      }
    });
    const ftCell = document.getElementById("offGrandHoursCell");
    if (ftCell) {
      ftCell.textContent = grand > 0 ? (Math.floor(grand / 4) + ":" + ((grand % 4) * 15 || "00")) : "";
    }
  }
}

function applySnapshotToOfficialPaper(paper, snapshot) {
  const allInputs = Array.from(paper.querySelectorAll("input"));
  (snapshot.inputsData || []).forEach((item, idx) => {
    if (allInputs[idx]) {
      allInputs[idx].value = item.val || "";
      allInputs[idx].readOnly = true;
      allInputs[idx].disabled = true;
    }
  });
  const grid = paper.querySelector("#officialOpsGrid");
  if (grid && Array.isArray(snapshot.redCells)) {
    grid.querySelectorAll("td.q-red-on").forEach(td => td.classList.remove("q-red-on"));
    snapshot.redCells.forEach(coord => {
      const [r, c] = coord.split("_").map(Number);
      if (grid.rows[r]?.cells[c]) grid.rows[r].cells[c].classList.add("q-red-on");
    });
    Array.from(grid.rows).forEach(tr => updateOfficialRowSum(tr));                                             
  }
  window.calcShiftSigs();
}
window.calcShiftSigs = function () {
  const paper = document.getElementById("officialInlinePaper");
  if (!paper) return;
  const startVal = parseFloat(paper.querySelector("#srStart")?.value) || 0;
  const endVal = parseFloat(paper.querySelector("#srEnd")?.value) || 0;
  const wasteVal = parseFloat(paper.querySelector("#srWaste")?.value) || 0;
  const total = (endVal >= startVal && endVal > 0) ? (endVal - startVal) : 0;
  const good = Math.max(0, total - wasteVal);
  const tEl = paper.querySelector("#srTotal");
  const gEl = paper.querySelector("#srGood");
  if (tEl) tEl.textContent = total;
  if (gEl) gEl.textContent = good;
};

window.autoFillCrew = function () {
  const mSel = document.getElementById("srMachine");
  const sSel = document.getElementById("srShift");
  const mIdx = mSel ? +mSel.value : 0;
  const sIdx = sSel ? +sSel.value : 0;
  const machines = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const lbl = document.getElementById("offMachLbl");
  if (lbl) lbl.textContent = machines[mIdx] || "";
  [0, 1, 2].forEach(i => {
    const c = document.getElementById("offChk" + i);
    if (c) c.textContent = i === sIdx ? "✔" : "";
  });

  let crew = [];
  if (typeof getCrewListForMachineShift === "function") {
    crew = getCrewListForMachineShift(mIdx, sIdx).filter(w => w.present);
  } else if (typeof appState !== "undefined" && appState.schedule) {
    ["op1", "asst", "daily", "sticker"].forEach(k => {
      const list = appState.schedule["m" + mIdx + "_s" + sIdx + "_" + k] || [];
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
        const inp = mk("input", "font-size:8px;");
        inp.value = val;
        td.appendChild(inp);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
  }
  const rem = document.getElementById("srRemarks");
  if (rem && crew.length && !rem.value) {
    rem.value = "دوام الطاقم: " + crew.map(w => w.name + " (" + (w.hours || "8 ساعات") + ")").join(" - ");
  }
};
// --- نهاية الجزء 4 من 5 ---
// ============================================================================
// ملف shift_report.js — الجزء 5 من 5 (الأخير)
// ============================================================================

function buildOfficialPaperSnapshot() {
  const paper = document.getElementById("officialInlinePaper");
  if (!paper) return null;
  const inputsData = Array.from(paper.querySelectorAll("input")).map((inp, idx) => ({
    idx, id: inp.id || "", val: inp.value || ""
  }));
  const redCells = [];
  const grid = paper.querySelector("#officialOpsGrid");
  if (grid) {
    Array.from(grid.rows).forEach((tr, r) => {
      Array.from(tr.cells).forEach((td, c) => {
        if (td.classList.contains("q-red-on")) redCells.push(r + "_" + c);
      });
    });
  }
  const mSel = document.getElementById("srMachine");
  const sSel = document.getElementById("srShift");
  const mIdx = mSel ? +mSel.value : 0;
  const sIdx = sSel ? +sSel.value : 0;
  const mList = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const sNames = ["صباح A.M", "مساء P.M", "ليل NIGHT"];
  return {
    machineIdx: mIdx,
    machineName: mList[mIdx] || "آلة كومباكتا 1",
    shiftIdx: sIdx,
    shiftName: sNames[sIdx] || "صباح A.M",
    date: paper.querySelector("#srDate")?.value || window.getLocalDateKey(),
    dayName: paper.querySelector("#srDay")?.value || "",
    total: paper.querySelector("#srTotal")?.textContent || "0",
    good: paper.querySelector("#srGood")?.textContent || "0",
    waste: paper.querySelector("#srWaste")?.value || "0",
    hours: document.getElementById("offGrandHoursCell")?.textContent || "0:00",
    remarks: paper.querySelector("#srRemarks")?.value || "",
    inputsData,
    redCells
  };
}

function getQuarterDraftKey() {
  const m = document.getElementById("srMachine")?.value || "0";
  const s = document.getElementById("srShift")?.value || "0";
  return `sr_quarter_draft_m${m}_s${s}`;
}

window.saveQuarterUpdateDraft = function (silent) {
  const snap = buildOfficialPaperSnapshot();
  if (!snap) return;
  try {
    localStorage.setItem(getQuarterDraftKey(), JSON.stringify(snap));
    if (!silent) alert("✅ تم حفظ التحديث المؤقت للوردية بنجاح!");
  } catch (e) {}
};

window.clearOfficialShiftReportDraft = function () {
  if (!confirm("هل تريد مسح جميع خانات التقرير الحالي والكتابة من جديد؟")) return;
  const paper = document.getElementById("officialInlinePaper");
  if (paper) {
    paper.querySelectorAll("input").forEach(input => { input.value = ""; });
    paper.querySelectorAll(".q-red-on").forEach(cell => cell.classList.remove("q-red-on"));
  }
  try { localStorage.removeItem(getQuarterDraftKey()); } catch (e) {}
  if (typeof window.calcShiftSigs === "function") window.calcShiftSigs();
  const grid = document.getElementById("officialOpsGrid");
  if (grid) Array.from(grid.rows).forEach(tr => updateOfficialRowSum(tr));
  alert("🗑️ تم مسح التقرير بنجاح. الحقول جاهزة للكتابة من جديد.");
};

window.restoreQuarterUpdateDraft = function () {
  const paper = document.getElementById("officialInlinePaper");
  if (!paper) return;
  try {
    const raw = localStorage.getItem(getQuarterDraftKey());
    if (!raw) return;
    const snap = JSON.parse(raw);
    const allInputs = Array.from(paper.querySelectorAll("input"));
    (snap.inputsData || []).forEach((item, idx) => {
      if (allInputs[idx] && item.val) allInputs[idx].value = item.val;
    });
    const grid = paper.querySelector("#officialOpsGrid");
    if (grid && Array.isArray(snap.redCells)) {
      snap.redCells.forEach(coord => {
        const [r, c] = coord.split("_").map(Number);
        if (grid.rows[r]?.cells[c]) grid.rows[r].cells[c].classList.add("q-red-on");
      });
         Array.from(grid.rows).forEach(tr => updateOfficialRowSum(tr));
    }
    window.calcShiftSigs();
  } catch (e) {}
};

window.sendOfficialSheetToDailyBook = async function () {
  const snap = buildOfficialPaperSnapshot();
  if (!snap) return;
  if (typeof window.appState === "undefined") window.appState = {};
  if (!Array.isArray(appState.lockedLeaderReports)) appState.lockedLeaderReports = [];

  const rec = {
    id: Date.now(),
    machine: snap.machineName,
    shift: snap.shiftName,
    dest: "all",
    total: snap.total,
    good: snap.good,
    waste: snap.waste,
    hours: snap.hours,
    stops: "الورقة الرسمية المعتمدة",
    remarks: snap.remarks,
    date: new Date().toLocaleString("ar-SA"),
    locked: true,
    paperSnapshot: snap
  };

  appState.lockedLeaderReports.unshift(rec);
  try { localStorage.removeItem(getQuarterDraftKey()); } catch (e) {}
  const saved = typeof saveToCloud === "function" ? await saveToCloud() : false;
  if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
  showProductionSendResult(saved, "✅ تم حفظ وإرسال الورقة الرسمية إلى دفتر دائرة الإنتاج (للقراءة فقط 🔒).");
};

window.openSentOfficialPaper = function (reportId) {
  const rep = (appState?.lockedLeaderReports || []).find(r => String(r.id) === String(reportId));
  if (!rep || !rep.paperSnapshot) return alert("لا توجد تفاصيل محفوظة لهذا التقرير.");
  window.isLeaderOfficialSheetMode = false;
  if (typeof openView === "function") openView("shiftReportView");
  const box = document.getElementById("shiftReportContainer");
  if (box) {
    window.renderShiftReportForm(box, rep.paperSnapshot.machineIdx, rep.paperSnapshot.shiftIdx, rep.paperSnapshot, true);
  }
};

window.renderLockedReportsInTargets = function () {
  const list = appState?.lockedLeaderReports || [];
  const makeHtml = (items) => items.map(r => `
    <div class="item-card" style="border-right:4px solid #b45309; background:#fffbeb; color:#0f172a;">
      <div style="display:flex; justify-content:space-between;">
        <strong>🎛️ تقرير قائد الآلة: ${r.machine} (${r.shift})</strong>
        <span style="background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:4px; font-size:0.7rem; font-weight:bold;">مقفل 🔒</span>
      </div>
      <div style="margin:4px 0; font-size:0.8rem;">✅ السليم: <b>${r.good}</b> | ⛔ التالف: <b>${r.waste}</b> | ⏱️ الساعات: <b>${r.hours}</b></div>
      <small style="color:#64748b;">${r.date}</small>
      <button type="button" onclick="openSentOfficialPaper(${r.id})" style="margin-top:6px; width:100%; background:#1e3a8a; color:#fff; border:none; padding:7px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:0.78rem;">📄 فتح الورقة الرسمية (للقراءة فقط)</button>
    </div>`).join("");

  const adminBox = document.getElementById("adminSummaryBox");
  if (adminBox) {
    let holder = document.getElementById("adminLockedFeed");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "adminLockedFeed";
      adminBox.parentNode.insertBefore(holder, adminBox.nextSibling);
    }
    holder.innerHTML = list.length ? `<div style="font-weight:800; font-size:0.8rem; margin:6px 0;">📩 تقارير قادة الآلات الواردة (مقفلة 🔒):</div>` + makeHtml(list) : "";
  }
};

window.openLeaderOfficial8HourSheet = function () {
  const m = Number(document.getElementById("ldMachine")?.value || 0);
  const s = Number(document.getElementById("ldShift")?.value || 0);
  window.isLeaderOfficialSheetMode = true;
  if (typeof openView === "function") openView("shiftReportView");
  const box = document.getElementById("shiftReportContainer");
  if (box) {
    window.renderShiftReportForm(box, m, s, null, false);
    restoreQuarterUpdateDraft();
  }
};

window.openShiftReport = function () {
  window.isLeaderOfficialSheetMode = false;
  fbState.viewMode = "summary";
  if (typeof openView === "function") openView("shiftReportView");
  renderProductionDeptNotebook();
};
window.openProdBookNow = function (mIdx, sIdx) {
  try {
    fbState.viewMode = "book";
    fbState.machineIdx = Number(mIdx) || 0;
    fbState.shiftIdx = Number(sIdx) || 0;
    fbState.selectedDay = window.getLocalDateKey();
    fbState.pageIdx = 0;
    window.renderProductionDeptNotebook();
  } catch (err) {
    alert("تنبيه في الدفتر: " + err.message);
  }
};
window.isNotebookAdminUser = function () {
  if (typeof currentRole !== "undefined" && (currentRole === "admin" || currentRole === "مسؤول")) return true;
  if (typeof appState !== "undefined" && (appState.role === "admin" || appState.currentRole === "admin" || appState.isAdmin)) return true;
  const headerTxt = document.body?.innerText || "";
  return headerTxt.includes("مسؤول ✅") || headerTxt.includes("مسؤول\n✅");
};

window.extractItemDayKey = function (item) {
  const raw = item?.paperSnapshot?.date || item?.rawProData?.date || item?.date || "";
  const iso = String(raw).match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const dmy = String(raw).match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  const ts = Number(item?.id);
  if (ts > 1600000000000) return window.getLocalDateKey(new Date(ts));
  return window.getLocalDateKey();
};

window.formatArabicDayTitle = function (dayKey) {
  try {
    const dt = new Date(dayKey + "T12:00:00");
    const dayName = dt.toLocaleDateString("ar-SA", { weekday: "long" });
    return `${dayName} — ${dayKey.replace(/-/g, "/")}`;
  } catch (e) {
    return dayKey;
  }
};

window.openProdDayFolder = function (dayKey) {
  fbState.selectedDay = dayKey;
  fbState.viewMode = "day_shifts";
  window.renderProductionDeptNotebook();
};

window.openProdShift = function (dayKey, shiftIdx) {
  fbState.selectedDay = dayKey;
  fbState.shiftIdx = shiftIdx;
  fbState.viewMode = "shift_machines";
  window.renderProductionDeptNotebook();
};

window.openMachineDailyBook = function (dayKey, mIdx) {
  fbState.selectedDay = dayKey;
  fbState.machineIdx = mIdx;
  fbState.pageIdx = 0;
  fbState.viewMode = "book";
  window.renderProductionDeptNotebook();
};

window.deleteProdArchiveDay = async function (dayKey, ev) {
  if (ev) ev.stopPropagation();
  if (!window.isNotebookAdminUser()) return alert("⛔ هذه الصلاحية متاحة للمسؤول فقط.");
  if (!confirm(`⚠️ هل أنت متأكد من حذف جميع سجلات وتقارير يوم (${window.formatArabicDayTitle(dayKey)}) نهائياً؟`)) return;
  if (typeof appState !== "undefined") {
    if (Array.isArray(appState.lockedLeaderReports)) {
      appState.lockedLeaderReports = appState.lockedLeaderReports.filter(r => window.extractItemDayKey(r) !== dayKey);
    }
    ["cards", "productionCards", "productionDeptCards", "productionDeptInbox", "savedCards", "history"].forEach(k => {
      if (Array.isArray(appState[k])) {
        appState[k] = appState[k].filter(c => window.extractItemDayKey(c) !== dayKey);
      }
    });
  }
  if (typeof saveToCloud === "function") await saveToCloud();
  if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
  fbState.viewMode = "summary";
  window.renderProductionDeptNotebook();
};

window.deleteProductionNotebookEntry = async function (source, id) {
  if (!window.isNotebookAdminUser()) return alert("⛔ هذه الصلاحية متاحة للمسؤول فقط.");
  const allowedSources = ["lockedLeaderReports", "cards", "productionCards", "productionDeptCards", "productionDeptInbox", "savedCards", "history"];
  if (!allowedSources.includes(source) || !Array.isArray(appState?.[source])) return;
  const entries = appState[source];
  const entryIndex = entries.findIndex(item => String(item?.id) === String(id));
  if (entryIndex === -1) return alert("تعذر العثور على التقرير المطلوب حذفه.");
  if (!confirm("هل أنت متأكد من حذف هذا التقرير المرسل إلى دائرة الإنتاج نهائياً؟")) return;
  entries.splice(entryIndex, 1);
  if (typeof saveToCloud === "function") await saveToCloud();
  if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
  window.renderProductionDeptNotebook();
};

window.turnProdBookPage = function (delta) {
  fbState.pageIdx = Math.max(0, (fbState.pageIdx || 0) + delta);
  window.renderProductionDeptNotebook();
};

window.backToProdSummaries = function () {
  if (fbState.viewMode === "book") fbState.viewMode = "shift_machines";
  else if (fbState.viewMode === "shift_machines") fbState.viewMode = "day_shifts";
  else fbState.viewMode = "summary";
  window.renderProductionDeptNotebook();
};

function getNotebookItemShiftIndices(item) {
  const shiftIndex = item?.paperSnapshot?.shiftIdx ?? item?.rawProData?.shiftIdx ?? item?.shiftIdx;
  if (shiftIndex !== undefined && shiftIndex !== null && shiftIndex !== "") {
    const parsedIndex = Number(shiftIndex);
    if (Number.isInteger(parsedIndex) && parsedIndex >= 0 && parsedIndex < 3) return [parsedIndex];
  }

  const selectedShifts = item?.shiftMatData?.shifts;
  if (selectedShifts && typeof selectedShifts === "object") {
    const indices = ["morning", "evening", "night"]
      .map((key, index) => selectedShifts[key] ? index : -1)
      .filter(index => index !== -1);
    if (indices.length) return indices;
  }

  const shiftName = String(item?.shift || item?.rawProData?.shiftName || item?.shiftName || "").toLowerCase();
  if (shiftName.includes("صباح") || shiftName.includes("morning")) return [0];
  if (shiftName.includes("مساء") || shiftName.includes("evening")) return [1];
  if (shiftName.includes("ليل") || shiftName.includes("night")) return [2];

  return [0, 1, 2];
}

function notebookItemMatchesMachine(item, machineIndex) {
  const machineFlags = item?.shiftMatData?.machines;
  const machineKeys = ["c1", "c2", "rotoman"];
  if (machineFlags && Object.values(machineFlags).some(Boolean)) return !!machineFlags[machineKeys[machineIndex]];

  const savedIndex = item?.paperSnapshot?.machineIdx ?? item?.rawProData?.machineIdx ?? item?.machineIdx;
  if (savedIndex !== undefined && savedIndex !== null && savedIndex !== "") {
    const parsedIndex = Number(savedIndex);
    if (Number.isInteger(parsedIndex)) return parsedIndex === machineIndex;
  }

  const machineText = [
    item?.machine,
    item?.paperSnapshot?.machineName,
    item?.rawProData?.machineName,
    item?.cardData?.machine
  ].filter(Boolean).join(" ").toLowerCase();
  const machineNames = [
    ["آلة كومباكتا 1", "compacta 1"],
    ["آلة كومباكتا 2", "compacta 2"],
    ["آلة الروتمان", "rotoman"]
  ][machineIndex];
  return machineNames.some(name => machineText.includes(name));
}

function notebookItemStats(item) {
  const data = item?.paperSnapshot || item?.rawProData || item || {};
  return {
    good: Number(data.good ?? item?.good) || 0,
    waste: Number(data.waste ?? item?.waste) || 0
  };
}

function getNotebookItemSource(item) {
  return ["productionDeptInbox", "productionDeptCards", "cards", "productionCards", "savedCards", "history"]
    .find(source => Array.isArray(appState?.[source]) && appState[source].includes(item));
}

window.renderProductionDeptNotebook = function () {
  const box = document.getElementById("shiftReportContainer");
  if (!box) return;
  box.innerHTML = "";

  const mList = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const sList = ["صباح A.M", "مساء P.M", "ليل NIGHT"];
  const sNames = ["الصباح", "المساء", "الليل"];
  const todayKey = window.getLocalDateKey();
  const isAdmin = window.isNotebookAdminUser();

  const locked = Array.isArray(appState?.lockedLeaderReports) ? appState.lockedLeaderReports : [];
  const allProdCards = [
    ...(Array.isArray(appState?.cards) ? appState.cards : []),
    ...(Array.isArray(appState?.productionCards) ? appState.productionCards : []),
    ...(Array.isArray(appState?.productionDeptCards) ? appState.productionDeptCards : []),
    ...(Array.isArray(appState?.productionDeptInbox) ? appState.productionDeptInbox : [])
  ].filter((item, i, arr) => arr.indexOf(item) === i);

  // المستوى 1: أرشيف الأيام (بطاقات التاريخ المختصرة + حذف للمسؤول فقط)
  if (!fbState.viewMode || fbState.viewMode === "summary") {
    const daySet = new Set([todayKey]);
    locked.forEach(r => daySet.add(window.extractItemDayKey(r)));
    allProdCards.forEach(c => daySet.add(window.extractItemDayKey(c)));
    const days = Array.from(daySet).sort((a, b) => b.localeCompare(a));

    const hdr = mk("div", "background:linear-gradient(135deg,#231f1c,#3d352e); color:#faf6ee; padding:16px; border-radius:14px; border-bottom:3px solid #9a7b3e; text-align:center;");
    hdr.innerHTML = `<div style="font-size:1.15rem; font-weight:800;">📚 أرشيف دفاتر الإنتاج اليومية</div><div style="font-size:0.82rem; color:#e7dec8; margin-top:4px;">اختر اليوم لفتح دفاتر الآلات الخاصة به (مقفلة للقراءة فقط 🔒)</div>`;
    box.appendChild(hdr);

    const grid = mk("div", "display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:12px; margin-top:12px;");
    days.forEach(dKey => {
      const dRep = locked.filter(r => window.extractItemDayKey(r) === dKey);
      const dCards = allProdCards.filter(c => window.extractItemDayKey(c) === dKey);
      const dItems = [...dRep, ...dCards];
      const isToday = dKey === todayKey;
      const card = mk("div", "background:#faf6ee; border:1.5px solid #d6cbb5; border-right:5px solid " + (isToday ? "#1b5e43" : "#9a7b3e") + "; border-radius:12px; padding:14px; cursor:pointer; box-shadow:0 4px 12px rgba(35,31,28,0.08); display:flex; flex-direction:column; gap:8px;");
      card.onclick = () => window.openProdDayFolder(dKey);
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color:#231f1c; font-size:0.95rem;">📅 ${window.formatArabicDayTitle(dKey)}</strong>
          ${isToday ? `<span style="background:#1b5e43; color:#fff; padding:2px 8px; border-radius:12px; font-size:0.72rem; font-weight:bold;">اليوم</span>` : ""}
        </div>
        <div style="font-size:0.8rem; color:#5c5346;">📄 إجمالي الأوراق والتقارير المحفوظة: <b>${dItems.length}</b></div>
        <div style="display:flex; gap:6px; margin-top:4px;">
          <button type="button" style="flex:1; background:#231f1c; color:#faf6ee; border:none; padding:8px; border-radius:8px; font-weight:bold; cursor:pointer; font-size:0.82rem;">📂 فتح ملف اليوم</button>
          ${isAdmin ? `<button type="button" onclick="window.deleteProdArchiveDay('${dKey}', event)" style="background:#b91c1c; color:#fff; border:none; padding:8px 11px; border-radius:8px; font-weight:bold; cursor:pointer; font-size:0.8rem;">🗑️ حذف</button>` : ""}
        </div>
      `;
      grid.appendChild(card);
    });
    box.appendChild(grid);
    return;
  }

  // المستوى 2: ملخص اليوم والورديات
  if (fbState.viewMode === "day_shifts") {
    const dKey = fbState.selectedDay || todayKey;
    const dRep = locked.filter(r => window.extractItemDayKey(r) === dKey);
    const dCards = allProdCards.filter(c => window.extractItemDayKey(c) === dKey);
    const dayItems = [...dRep, ...dCards];

    const topBar = mk("div", "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f3ece0; border:1px solid #d6cbb5; padding:10px 14px; border-radius:12px; margin-bottom:10px;");
    topBar.innerHTML = `
      <button type="button" onclick="window.backToProdSummaries()" style="background:#231f1c; color:#faf6ee; border:none; padding:7px 14px; border-radius:8px; font-weight:bold; cursor:pointer;">→ العودة لأرشيف الأيام</button>
      <strong style="color:#231f1c; font-size:0.95rem;">📅 ${window.formatArabicDayTitle(dKey)}</strong>
    `;
    box.appendChild(topBar);

    const dayGood = dayItems.reduce((sum, item) => sum + notebookItemStats(item).good, 0);
    const dayWaste = dayItems.reduce((sum, item) => sum + notebookItemStats(item).waste, 0);
    const daySummary = mk("div", "background:#faf6ee; border:1.5px solid #d6cbb5; border-right:5px solid #1b5e43; border-radius:12px; padding:14px; margin-bottom:12px; color:#231f1c;");
    daySummary.innerHTML = `
      <strong style="font-size:1rem;">📊 ملخص اليوم الكامل</strong>
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:8px; margin-top:10px; text-align:center;">
        <div style="background:#f3ece0; border-radius:8px; padding:8px;">📄 التقارير والأوراق<br><b>${dayItems.length}</b></div>
        <div style="background:#f3ece0; border-radius:8px; padding:8px;">✅ الإنتاج السليم<br><b>${dayGood}</b></div>
        <div style="background:#f3ece0; border-radius:8px; padding:8px;">⛔ الإنتاج التالف<br><b>${dayWaste}</b></div>
      </div>
    `;
    box.appendChild(daySummary);

    const shiftGrid = mk("div", "display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px;");
    sList.forEach((shiftLabel, shiftIndex) => {
      const shiftItems = dayItems.filter(item => getNotebookItemShiftIndices(item).includes(shiftIndex));
      const shiftGood = shiftItems.reduce((sum, item) => sum + notebookItemStats(item).good, 0);
      const shiftWaste = shiftItems.reduce((sum, item) => sum + notebookItemStats(item).waste, 0);
      const shiftCard = mk("div", "background:#faf6ee; border:1.5px solid #d6cbb5; border-right:5px solid #9a7b3e; border-radius:12px; padding:15px; color:#231f1c; display:flex; flex-direction:column; gap:10px;");
      shiftCard.innerHTML = `
        <strong style="font-size:1.02rem;">🕒 ملخص وردية ${sNames[shiftIndex]} (${shiftLabel})</strong>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; text-align:center;">
          <div style="background:#f3ece0; border-radius:8px; padding:7px;"><small>الأوراق</small><br><b>${shiftItems.length}</b></div>
          <div style="background:#f3ece0; border-radius:8px; padding:7px;"><small>السليم</small><br><b style="color:#1b5e43;">${shiftGood}</b></div>
          <div style="background:#f3ece0; border-radius:8px; padding:7px;"><small>التالف</small><br><b style="color:#b91c1c;">${shiftWaste}</b></div>
        </div>
        <button type="button" style="background:#1b5e43; color:#fff; border:none; padding:10px; border-radius:9px; font-weight:800; cursor:pointer;">فتح ملخص الوردية والآلات</button>
      `;
      shiftCard.querySelector("button").onclick = () => window.openProdShift(dKey, shiftIndex);
      shiftGrid.appendChild(shiftCard);
    });
    box.appendChild(shiftGrid);
    return;
  }

  // المستوى 3: ملخص الآلات داخل الوردية المختارة
  if (fbState.viewMode === "shift_machines") {
    const dKey = fbState.selectedDay || todayKey;
    const shiftIndex = Number(fbState.shiftIdx) || 0;
    const dRep = locked.filter(r => window.extractItemDayKey(r) === dKey && getNotebookItemShiftIndices(r).includes(shiftIndex));
    const dCards = allProdCards.filter(c => window.extractItemDayKey(c) === dKey && getNotebookItemShiftIndices(c).includes(shiftIndex));

    const topBar = mk("div", "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f3ece0; border:1px solid #d6cbb5; padding:10px 14px; border-radius:12px; margin-bottom:10px;");
    topBar.innerHTML = `
      <button type="button" onclick="window.backToProdSummaries()" style="background:#231f1c; color:#faf6ee; border:none; padding:7px 14px; border-radius:8px; font-weight:bold; cursor:pointer;">→ العودة لملخص الورديات</button>
      <strong style="color:#231f1c; font-size:0.95rem;">📅 ${window.formatArabicDayTitle(dKey)} — وردية ${sNames[shiftIndex]}</strong>
    `;
    box.appendChild(topBar);

    const mGrid = mk("div", "display:grid; grid-template-columns:repeat(auto-fit,minmax(270px,1fr)); gap:12px;");
    mList.forEach((mName, mIdx) => {
      const mReps = dRep.filter(r => notebookItemMatchesMachine(r, mIdx));
      const mLCards = dCards.filter(c => c.rawProData && notebookItemMatchesMachine(c, mIdx));
      const mFCards = dCards.filter(c => !c.rawProData && getNotebookItemSource(c) !== "productionDeptInbox" && notebookItemMatchesMachine(c, mIdx));
      const mInbox = dCards.filter(c => getNotebookItemSource(c) === "productionDeptInbox" && notebookItemMatchesMachine(c, mIdx));
      const machineItems = [...mReps, ...mLCards, ...mFCards, ...mInbox];
      const totalGood = machineItems.reduce((sum, item) => sum + notebookItemStats(item).good, 0);
      const totalWaste = machineItems.reduce((sum, item) => sum + notebookItemStats(item).waste, 0);
      const sheetsCount = mReps.length + mLCards.length + mFCards.length + mInbox.length;

      const mc = mk("div", "background:#faf6ee; border:1.5px solid #d6cbb5; border-right:5px solid #1b5e43; border-radius:14px; padding:15px; box-shadow:0 4px 14px rgba(35,31,28,0.08); display:flex; flex-direction:column; gap:10px;");
      mc.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:1.05rem; color:#231f1c;">🖨️ ${mName}</strong>
          <span style="background:#e7dec8; color:#4a3f35; padding:3px 9px; border-radius:10px; font-size:0.75rem; font-weight:bold;">${sheetsCount} أوراق</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; text-align:center;">
          <div style="background:#f3ece0; border:1px solid #dfd5c0; border-radius:8px; padding:6px;"><small style="color:#6b5e4f; display:block;">السليم</small><strong style="color:#1b5e43;">${totalGood}</strong></div>
          <div style="background:#f3ece0; border:1px solid #dfd5c0; border-radius:8px; padding:6px;"><small style="color:#6b5e4f; display:block;">التالف</small><strong style="color:#b91c1c;">${totalWaste}</strong></div>
          <div style="background:#f3ece0; border:1px solid #dfd5c0; border-radius:8px; padding:6px;"><small style="color:#6b5e4f; display:block;">التغذية</small><strong style="color:#231f1c;">${mFCards.length}</strong></div>
        </div>
        <button type="button" onclick="window.openMachineDailyBook('${dKey}', ${mIdx})" style="width:100%; background:#1b5e43; color:#fff; border:none; padding:10px; border-radius:9px; font-weight:800; cursor:pointer; font-size:0.88rem;">📖 فتح دفتر ${mName} (للقراءة فقط 🔒)</button>
      `;
      mGrid.appendChild(mc);
    });
    box.appendChild(mGrid);
    return;
  }
  // المستوى 4: دفتر الآلة القابل للتقليب
  const dKey = fbState.selectedDay || todayKey;
  const mName = mList[fbState.machineIdx] || mList[0];
  const shiftIndex = Number(fbState.shiftIdx) || 0;

  const dayReps = locked.filter(r => window.extractItemDayKey(r) === dKey && getNotebookItemShiftIndices(r).includes(shiftIndex) && notebookItemMatchesMachine(r, fbState.machineIdx));
  const dayLCards = allProdCards.filter(c => window.extractItemDayKey(c) === dKey && getNotebookItemShiftIndices(c).includes(shiftIndex) && c.rawProData && notebookItemMatchesMachine(c, fbState.machineIdx));
  const dayFCards = allProdCards.filter(c => window.extractItemDayKey(c) === dKey && getNotebookItemShiftIndices(c).includes(shiftIndex) && getNotebookItemSource(c) !== "productionDeptInbox" && !c.rawProData && notebookItemMatchesMachine(c, fbState.machineIdx));
  const dayInbox = allProdCards.filter(c => window.extractItemDayKey(c) === dKey && getNotebookItemShiftIndices(c).includes(shiftIndex) && getNotebookItemSource(c) === "productionDeptInbox" && notebookItemMatchesMachine(c, fbState.machineIdx));

  const pages = [];
  dayReps.forEach((rep, idx) => {
    pages.push({
      type: rep.paperSnapshot ? "official" : "leader_summary",
      title: `📄 ورقة قائد الآلة الرسمية (${rep.shift || sNames[shiftIndex]}) #${idx + 1}`,
      data: rep,
      source: "lockedLeaderReports"
    });
  });
  dayLCards.forEach((lc, idx) => {
    pages.push({
      type: "leader_card",
      title: `🎛️ تقرير قائد الآلة (${lc.rawProData?.shiftName || ""}) #${idx + 1}`,
      data: lc,
      source: getNotebookItemSource(lc)
    });
  });
  dayFCards.forEach((fc, idx) => {
    pages.push({
      type: "feeder",
      title: `🧻 ورقة وحدة التغذية #${idx + 1}: ${fc.title || ""}`,
      data: fc,
      source: getNotebookItemSource(fc)
    });
  });
  dayInbox.forEach((item, idx) => {
    pages.push({
      type: "inbox",
      title: `📥 ${item.title || "تقرير الإنتاج"} #${idx + 1}`,
      data: item,
      source: "productionDeptInbox"
    });
  });
  if (!pages.length) pages.push({ type: "empty", title: "لا توجد أوراق مسجلة لهذه الآلة في هذا اليوم", data: null });
  if (fbState.pageIdx >= pages.length) fbState.pageIdx = 0;

  const cur = pages[fbState.pageIdx];

  const topNav = mk("div", "display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f3ece0; border:1px solid #d6cbb5; padding:10px 14px; border-radius:12px; margin-bottom:10px;");
  topNav.innerHTML = `
    <div style="display:flex; align-items:center; gap:8px;">
      <button type="button" onclick="window.backToProdSummaries()" style="background:#231f1c; color:#faf6ee; border:none; padding:7px 14px; border-radius:8px; font-weight:bold; cursor:pointer;">→ العودة للآلات</button>
      <strong style="color:#231f1c; font-size:0.95rem;">📖 دفتر ${mName} — وردية ${sNames[shiftIndex]} — ${window.formatArabicDayTitle(dKey)}</strong>
    </div>
    <span style="background:#e7dec8; color:#4a3f35; border:1px solid #cbbd9f; padding:5px 10px; border-radius:8px; font-size:0.78rem; font-weight:bold;">🔒 للقراءة فقط — اضغط على حافة الورقة أو الأزرار للتقليب</span>
  `;
  box.appendChild(topNav);

  const bookFrame = mk("div", "width:100%; background:linear-gradient(180deg,#efe6d5,#faf6ee); border:2px solid #cbbd9f; border-radius:16px; box-shadow:0 12px 28px rgba(35,31,28,0.14); padding:14px; position:relative; transition:all 0.25s ease;");

  const pageHeader = mk("div", "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; border-bottom:2px solid #d6cbb5; padding-bottom:8px; margin-bottom:10px;");
  pageHeader.innerHTML = `
    <span style="font-weight:800; color:#1b5e43; font-size:0.95rem;">${cur.title}</span>
    <span style="background:#231f1c; color:#faf6ee; padding:3px 12px; border-radius:20px; font-size:0.78rem; font-weight:bold;">ورقة ${fbState.pageIdx + 1} من ${pages.length}</span>
  `;
  if (isAdmin && cur.source && cur.data?.id !== undefined) {
    const deleteBtn = mk("button", "background:#b91c1c; color:#fff; border:0; border-radius:7px; padding:6px 10px; font-weight:bold; cursor:pointer;", "🗑️ حذف التقرير");
    deleteBtn.type = "button";
    deleteBtn.onclick = () => window.deleteProductionNotebookEntry(cur.source, cur.data.id);
    pageHeader.appendChild(deleteBtn);
  }
  bookFrame.appendChild(pageHeader);

  const sheetCanvas = mk("div", "width:100%; min-height:360px; background:#fffdf9; border:1px solid #dfd5c0; border-radius:12px; padding:12px; position:relative; overflow-x:auto; box-shadow:inset 0 0 18px rgba(154,123,62,0.08);");
  sheetCanvas.classList.add("pd-readonly-lock");

  // تقليب الورقة بالضغط بالماوس أو اللمس على الحافة اليمنى (السابق) أو اليسرى (التالي)
  sheetCanvas.title = "اضغط على الجانب الأيسر للورقة التالية، أو الجانب الأيمن للورقة السابقة";
  sheetCanvas.onclick = function (e) {
    const rect = sheetCanvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width * 0.28 && fbState.pageIdx < pages.length - 1) {
      window.turnProdBookPage(1);
    } else if (clickX > rect.width * 0.72 && fbState.pageIdx > 0) {
      window.turnProdBookPage(-1);
    }
  };

  const innerPage = mk("div", "width:100%;");
  if (cur.type === "official") {
    const snap = { rows: [], ...cur.data.paperSnapshot };
    window.renderShiftReportForm(innerPage, snap.machineIdx ?? fbState.machineIdx, snap.shiftIdx ?? 0, snap, true);
  } else if (cur.type === "leader_summary") {
    const r = cur.data;
    innerPage.innerHTML = `
      <div style="background:#faf6ee; border:1px solid #d6cbb5; border-radius:10px; padding:16px; font-size:0.9rem; line-height:2; color:#231f1c;">
        <div><b>الآلة:</b> ${r.machine} | <b>الوردية:</b> ${r.shift}</div>
        <div><b>الإنتاج السليم:</b> <span style="color:#1b5e43; font-weight:bold;">${r.good}</span> | <b>التالف:</b> <span style="color:#b91c1c; font-weight:bold;">${r.waste}</span></div>
        <div><b>ساعات العمل والتوقفات:</b> ${r.hours} (${r.stops || "—"})</div>
        <div><b>ملاحظات الطاقم:</b> ${r.remarks || "—"}</div>
      </div>
    `;
  } else if (cur.type === "inbox") {
    const item = cur.data;
    innerPage.innerHTML = `
      <div style="background:#faf6ee;border:1px solid #d6cbb5;border-right:5px solid #1b5e43;border-radius:10px;padding:16px;font-size:0.9rem;line-height:2;color:#231f1c;">
        <div style="display:flex;justify-content:space-between;gap:8px;"><strong>${item.title || "تقرير الإنتاج"}</strong><span style="background:#dcfce7;color:#166534;border-radius:12px;padding:2px 8px;font-size:.72rem;font-weight:bold;">مقفل للقراءة فقط 🔒</span></div>
        <div><b>الآلة:</b> ${item.machine || "—"} | <b>الوردية:</b> ${item.shift || "—"}</div>
        <div><b>التاريخ:</b> ${item.date || "—"} | <b>وقت الإرسال:</b> ${item.timestamp || "—"}</div>
        <hr style="border:0;border-top:1px solid #d6cbb5;margin:8px 0;">
        <div style="white-space:pre-line;">${String(item.summary || "لا توجد تفاصيل إضافية").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
      </div>
    `;
  } else if (cur.type === "leader_card") {
    const p = cur.data.rawProData || {};
    const workersHtml = Array.isArray(p.workers) && p.workers.length
      ? p.workers.map((w, i) => `<div>${i + 1}. <b>${w.name}</b> — ${w.role || ""} (${w.hours || "8 ساعات"})</div>`).join("")
      : "<div>لا يوجد طاقم مسجل</div>";
    innerPage.innerHTML = `
      <div style="background:#faf6ee; border:1px solid #d6cbb5; border-radius:10px; padding:16px; font-size:0.9rem; line-height:2; color:#231f1c;">
        <div><b>الملزمة / الإصدار:</b> ${p.sig || "—"} | <b>التاريخ:</b> ${p.date || "—"}</div>
        <div><b>العداد:</b> من <b>${p.start ?? 0}</b> إلى <b>${p.end ?? 0}</b></div>
        <div><b>الإجمالي:</b> ${p.total ?? 0} | <b style="color:#1b5e43;">السليم:</b> ${p.good ?? 0} | <b style="color:#b91c1c;">التالف:</b> ${p.waste ?? 0}</div>
        <hr style="border:0; border-top:1px solid #d6cbb5; margin:8px 0;">
        <div><b>👥 الطاقم الحاضر:</b>${workersHtml}</div>
        <div style="margin-top:8px;"><b>📝 ملاحظات:</b> ${p.remarks || "—"}</div>
      </div>
    `;
  } else if (cur.type === "feeder") {
    if (cur.data.shiftMatData && typeof renderShiftMatSheetSection === "function") {
      shiftMatDraft = { rows: [], ...JSON.parse(JSON.stringify(cur.data.shiftMatData)) };
      renderShiftMatSheetSection(innerPage, false);
    } else if (cur.data.cardData && typeof renderReelsSheetSection === "function") {
      reelsDraft = { rows: [], ...JSON.parse(JSON.stringify(cur.data.cardData)) };
      renderReelsSheetSection(innerPage);
    }
  } else {
    innerPage.innerHTML = `<div style="text-align:center; padding:40px 10px; color:#6b5e4f; font-weight:bold;">📭 لا توجد أوراق مسجلة لهذه الآلة في هذا اليوم بعد.</div>`;
  }

  sheetCanvas.appendChild(innerPage);
  bookFrame.appendChild(sheetCanvas);

  const flipBar = mk("div", "display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:12px; padding-top:10px; border-top:1px solid #d6cbb5;");
  flipBar.innerHTML = `
    <button type="button" onclick="window.turnProdBookPage(-1)" ${fbState.pageIdx === 0 ? "disabled" : ""} style="background:#231f1c; color:#faf6ee; border:none; padding:9px 16px; border-radius:8px; font-weight:bold; cursor:pointer; opacity:${fbState.pageIdx === 0 ? "0.35" : "1"};">▶ الورقة السابقة</button>
    <span style="font-weight:800; font-size:0.86rem; color:#231f1c;">${fbState.pageIdx + 1} / ${pages.length}</span>
    <button type="button" onclick="window.turnProdBookPage(1)" ${fbState.pageIdx >= pages.length - 1 ? "disabled" : ""} style="background:#1b5e43; color:#fff; border:none; padding:9px 16px; border-radius:8px; font-weight:bold; cursor:pointer; opacity:${fbState.pageIdx >= pages.length - 1 ? "0.35" : "1"};">الورقة التالية ◀</button>
  `;
  bookFrame.appendChild(flipBar);
  box.appendChild(bookFrame);

  sheetCanvas.querySelectorAll("input, textarea, select").forEach(el => { el.readOnly = true; el.disabled = true; });
};

if (typeof renderLockedReportsInTargets === "function") renderLockedReportsInTargets();
// --- نهاية ملف shift_report.js بالكامل ---

  
  
