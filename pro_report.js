const proStops = [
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
  { ar: "تمسيح", en: "Clen Blanket" },
  { ar: "تغيير ملزمة", en: "Chang Sig" },
  { ar: "سحب بروفة", en: "Proof" },
  { ar: "حاجة خارجية", en: "External" },
  { ar: "أخرى", en: "Others" }
];

let proGrid = Array.from({ length: 17 }, () => Array(32).fill(false));

function openShiftReport() {
  openView("shiftReportView");
  buildProReportUI();
}

function fmtQ(q) {
  if (!q) return "";
  const h = Math.floor(q / 4), m = (q % 4) * 15;
  return `${h}:${m === 0 ? "00" : m}`;
}

function tapProCell(r, c) {
  proGrid[r][c] = !proGrid[r][c];
  const td = document.getElementById(`pc_${r}_${c}`);
  if (td) {
    td.style.background = proGrid[r][c] ? "#dc2626" : "";
    td.style.color = proGrid[r][c] ? "#fff" : "";
  }
  const rSum = proGrid[r].filter(Boolean).length;
  const rEl = document.getElementById(`psum_${r}`);
  if (rEl) rEl.innerText = fmtQ(rSum) || "0:00";

  let totalQ = 0;
  proGrid.forEach(row => totalQ += row.filter(Boolean).length);
  const gEl = document.getElementById("proGrandTime");
  if (gEl) {
    gEl.innerText = `${fmtQ(totalQ) || "0:00"} / 8:00 ساعات`;
    gEl.style.color = totalQ === 32 ? "#15803d" : "#dc2626";
  }
}

function buildProReportUI() {
  const box = document.getElementById("shiftReportContainer");
  if (!box) return;

  const rowsHtml = proStops.map((st, r) => {
    const cells = Array.from({ length: 32 }, (_, c) => {
      const lbl = [15, 30, 45, 60][c % 4];
      const on = proGrid[r][c];
      const bdr = (c % 4 === 3) ? "border-left:2px solid #0f172a;" : "border-left:1px solid #cbd5e1;";
      return `<td id="pc_${r}_${c}" onclick="tapProCell(${r},${c})" style="cursor:pointer;text-align:center;font-size:0.62rem;padding:4px 1px;min-width:21px;user-select:none;${bdr}background:${on ? '#dc2626' : ''};color:${on ? '#fff' : ''};">${lbl}</td>`;
    }).join("");
    return `<tr style="border-bottom:1px solid var(--border);">
      <td style="background:#dcfce7;color:#15803d;font-weight:700;font-size:0.7rem;padding:4px;white-space:nowrap;position:sticky;right:0;z-index:2;border-left:2px solid #0f172a;">${st.ar}<br><small style="color:#1e3a8a;">${st.en}</small></td>
      ${cells}
      <td id="psum_${r}" style="font-weight:800;font-size:0.74rem;text-align:center;padding:4px;background:#f8fafc;min-width:44px;">${fmtQ(proGrid[r].filter(Boolean).length) || "0:00"}</td>
    </tr>`;
  }).join("");

  box.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <div><label style="font-size:0.72rem;font-weight:700;">رقم العقد:</label><input type="text" id="prContract" placeholder="رقم العقد..." /></div>
      <div><label style="font-size:0.72rem;font-weight:700;">السنة:</label><input type="text" id="prYear" placeholder="1447هـ / 2026" /></div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <div><label style="font-size:0.74rem;font-weight:700;">الآلة (MACHINE):</label>
        <select id="prMach" onchange="fillProCrew()"><option value="0">آلة كومباكتا 1</option><option value="1">آلة كومباكتا 2</option><option value="2">آلة الروتمان</option></select>
      </div>
      <div><label style="font-size:0.74rem;font-weight:700;">الوردية (SHIFT):</label>
        <select id="prShift" onchange="fillProCrew()"><option value="0">صباح A.M</option><option value="1">مساء P.M</option><option value="2">ليل NIGHT</option></select>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
      <div><label style="font-size:0.72rem;font-weight:700;">اليوم (DAY):</label><input type="text" id="prDay" placeholder="الخميس" /></div>
      <div><label style="font-size:0.72rem;font-weight:700;">التاريخ (DATE):</label><input type="date" id="prDate" /></div>
      <div><label style="font-size:0.72rem;font-weight:700;">السرعة (SPEED):</label><input type="text" id="prSpeed" placeholder="35000" /></div>
    </div>

    <div style="background:#dcfce7;padding:8px;border-radius:8px;margin-bottom:8px;border:1px solid #86efac;">
      <strong style="font-size:0.76rem;color:#15803d;">بيانات الإصدار (Edition) وتصنيفه:</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
        <div><label style="font-size:0.7rem;font-weight:700;">كود Code:</label><input type="text" id="prCode" placeholder="كود..." /></div>
        <div><label style="font-size:0.7rem;font-weight:700;">نوعه Type:</label><input type="text" id="prType" placeholder="نوعه..." /></div>
        <div><label style="font-size:0.7rem;font-weight:700;">رقمه No.:</label><input type="text" id="prNo" placeholder="رقمه..." /></div>
        <div><label style="font-size:0.7rem;font-weight:700;">ملزمة Sig.:</label><input type="text" id="prSig" placeholder="ملزمة..." /></div>
      </div>
      <label style="font-size:0.7rem;font-weight:700;">تصنيف الإصدار (Edition Classification):</label>
      <select id="prClass" style="margin-bottom:0;">
        <option value="بدون تحديد">بدون تحديد</option>
        <option value="وقف">وقف</option>
        <option value="تسويق">تسويق</option>
        <option value="حجاج">حجاج</option>
      </select>
    </div>

    <div style="background:#eff6ff;padding:6px;border-radius:8px;margin-bottom:8px;border:1px solid #bfdbfe;">
      <strong style="font-size:0.75rem;color:#1e3a8a;">الطاقم المعبأ تلقائياً من الجدول:</strong>
      <div id="prCrewBox" style="font-size:0.73rem;margin-top:4px;"></div>
    </div>

    <div style="background:#f8fafc;padding:8px;border-radius:8px;border:1.5px solid var(--primary);margin-bottom:8px;">
      <strong style="font-size:0.76rem;color:var(--primary);">🔢 عدادات التشغيل وحساب الملازم:</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
        <div><label style="font-size:0.71rem;font-weight:700;">العدد عند بداية الوردية:</label><input type="number" id="prStart" oninput="calcProSigs()" placeholder="0" /></div>
        <div><label style="font-size:0.71rem;font-weight:700;">العدد عند نهاية الوردية:</label><input type="number" id="prEnd" oninput="calcProSigs()" placeholder="0" /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:4px;text-align:center;">
        <div style="background:#e2e8f0;padding:4px;border-radius:6px;"><small>إجمالي الملازم المطبوعة</small><br><strong id="prTotal" style="color:var(--primary);">0</strong></div>
        <div style="background:#fee2e2;padding:4px;border-radius:6px;"><small>الملازم التالفة</small><input type="number" id="prWaste" oninput="calcProSigs()" placeholder="0" style="text-align:center;margin:2px 0;padding:3px;" /></div>
        <div style="background:#dcfce7;padding:4px;border-radius:6px;"><small>الملازم السليمة</small><br><strong id="prGood" style="color:var(--green);">0</strong></div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 4px;">
      <strong style="font-size:0.76rem;">🟥 جدول الـ 8 ساعات (المس لتلوين المربع بالأحمر):</strong>
      <span id="proGrandTime" style="font-size:0.76rem;font-weight:800;color:#dc2626;">0:00 / 8:00 ساعات</span>
    </div>

    <div style="overflow-x:auto;border:1.5px solid #0f172a;border-radius:8px;margin-bottom:8px;">
      <table style="border-collapse:collapse;width:max-content;background:var(--card);">
        <thead>
          <tr style="background:#1e3a8a;color:#fff;font-size:0.72rem;">
            <th style="padding:5px;position:sticky;right:0;background:#1e3a8a;z-index:3;border-left:2px solid #0f172a;">البيان / الوقت</th>
            <th colspan="4" style="border-left:2px solid #fff;padding:4px;">1</th><th colspan="4" style="border-left:2px solid #fff;padding:4px;">2</th>
            <th colspan="4" style="border-left:2px solid #fff;padding:4px;">3</th><th colspan="4" style="border-left:2px solid #fff;padding:4px;">4</th>
            <th colspan="4" style="border-left:2px solid #fff;padding:4px;">5</th><th colspan="4" style="border-left:2px solid #fff;padding:4px;">6</th>
            <th colspan="4" style="border-left:2px solid #fff;padding:4px;">7</th><th colspan="4" style="border-left:2px solid #fff;padding:4px;">8</th>
            <th style="padding:4px;">المجموع</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>

    <label style="font-size:0.74rem;font-weight:700;">ملاحظات (REMARKS):</label>
    <textarea id="prRemarks" rows="3" placeholder="اكتب ملاحظات الوردية هنا..."></textarea>

    <button class="submit-btn" style="background:#15803d;" onclick="printProSingleA4()">🖨️ طباعة / حفظ PDF مطابق للنموذج الرسمي (A4)</button>
  `;

  document.getElementById("prMach").value = currentMachine;
  document.getElementById("prShift").value = currentShift;
  document.getElementById("prDate").valueAsDate = new Date();
  fillProCrew();
}

function getProCrew() {
  const m = document.getElementById("prMach").value;
  const s = document.getElementById("prShift").value;
  let list = [];
  const roles = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders))
    ? roleHeaders
    : [
        { key: "op1", title: "مشغل آلة أول" },
        { key: "asst", title: "مساعد فني" },
        { key: "daily", title: "عامل يومي" },
        { key: "sticker", title: "عامل ستيكر" }
      ];

  if (typeof appState !== "undefined" && appState.schedule) {
    roles.forEach(r => {
      const emps = appState.schedule[`m${m}_s${s}_${r.key}`] || [];
      emps.forEach(e => list.push({ name: e.name, comp: e.comp, role: r.title }));
    });
  }
  return list.slice(0, 12);
}

function fillProCrew() {
  const c = getProCrew();
  const b = document.getElementById("prCrewBox");
  if (!b) return;
  b.innerHTML = c.length
    ? c.map((x, i) => `<div style="padding:3px 0; border-bottom:1px dashed #93c5fd;">${i + 1}. <b>${x.name}</b> — رقم الكمبيوتر: <code>${x.comp}</code> <small style="color:#15803d;">(${x.role})</small></div>`).join("")
    : `<span style="color:#b91c1c;">لا يوجد موظفون معيّنون في هذه الآلة وهذه الوردية بعد.</span>`;
}


function calcProSigs() {
  const s = +document.getElementById("prStart").value || 0, e = +document.getElementById("prEnd").value || 0, w = +document.getElementById("prWaste").value || 0;
  const tot = Math.max(0, e - s), gd = Math.max(0, tot - w);
  document.getElementById("prTotal").innerText = tot.toLocaleString();
  document.getElementById("prGood").innerText = gd.toLocaleString();
}

function printProSingleA4() {
  const m = document.getElementById("prMach").value, s = +document.getElementById("prShift").value;
  const cls = document.getElementById("prClass").value;
  const crew = getProCrew();
  let totalQuartersAll = 0;

  const crewRows = Array.from({ length: 12 }, (_, i) => {
    const emp = crew[i] || { name: "", comp: "" };
    return `<tr>
      <td style="background:#a9d08e !important;font-weight:bold;width:7%;">${i + 1}</td>
      <td style="width:45%;">${emp.name}</td>
      <td style="width:26%;">${emp.name ? (appState.shiftTimes[s] || "").split("(")[0] : ""}</td>
      <td style="width:22%;">${emp.comp}</td>
    </tr>`;
  }).join("");

  const stopRows = proStops.map((st, r) => {
    const rowQ = proGrid[r].filter(Boolean).length;
    totalQuartersAll += rowQ;
    const cells = Array.from({ length: 32 }, (_, c) => {
      const on = proGrid[r][c];
      const bdrL = (c % 4 === 3) ? "border-left:1.5px solid #000 !important;" : "border-left:0.5px solid #666 !important;";
      return `<td style="background:${on ? '#dc2626 !important' : '#fff'};${bdrL}padding:0;"></td>`;
    }).join("");
    return `<tr>
      <td style="background:#a9d08e !important;font-weight:bold;text-align:right;padding-right:3px !important;">${st.ar}</td>
      <td style="background:#8ea9db !important;font-weight:bold;text-align:left;padding-left:3px !important;">${st.en}</td>
      ${cells}
      <td style="font-weight:bold;">${fmtQ(rowQ)}</td>
      <td></td>
    </tr>`;
  }).join("");

  const remarksLines = (document.getElementById("prRemarks").value || "").split("\n");
  const ruledLinesHtml = Array.from({ length: 7 }, (_, i) => `
    <div style="border-bottom:1px solid #444;min-height:13px;padding:1px 6px;font-size:7pt;text-align:right;">
      ${i === 0 ? `<span style="float:left;font-weight:bold;font-size:6.5pt;">وقع التقرير</span>` : ""}
      ${remarksLines[i] || ""}
    </div>`).join("");

  let pStyle = document.getElementById("portraitOnePageStyle");
  if (!pStyle) {
    pStyle = document.createElement("style");
    pStyle.id = "portraitOnePageStyle";
    document.head.appendChild(pStyle);
  }
  pStyle.innerHTML = `
    @page { size: A4 portrait; margin: 3mm; }
    @media print {
      html, body { width: 204mm !important; min-width: 204mm !important; height: 288mm !important; max-height: 288mm !important; overflow: hidden !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
      body * { visibility: hidden !important; }
      #a4PrintSheet, #a4PrintSheet * { visibility: visible !important; }
      #a4PrintSheet { display: block !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 204mm !important; min-width: 204mm !important; padding: 1.5mm !important; background: #fff !important; color: #000 !important; box-sizing: border-box !important; }
      #a4PrintSheet table { width: 100% !important; table-layout: fixed !important; border-collapse: collapse !important; }
      #a4PrintSheet th, #a4PrintSheet td { border: 1px solid #000 !important; padding: 1px 1px !important; font-size: 6.2pt !important; line-height: 1.12 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  `;

  const chk = (cond) => cond ? "☑" : "☐";
  const area = getPrintArea();
  area.innerHTML = `
    <div style="border:1.5px solid #000;padding:3px;font-family:Tahoma,sans-serif;direction:rtl;background:#fff;color:#000;">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:2px 4px;border-bottom:1.5px solid #000;">
        <div style="font-size:8pt;text-align:right;"><b>دائرة الإنتاج</b><br><span style="border-top:1px solid #000;display:inline-block;padding-top:1px;">وحدة الطباعة</span></div>
        <div style="text-align:center;"><b style="font-size:12pt;color:#15803d;">مجمع الملك فهد لطباعة المصحف الشريف</b></div>
        <div style="font-size:8pt;text-align:left;"><b>رؤية 2030</b><br><small>VISION 2030</small></div>
      </div>

      <div style="background:#5b9bd5 !important;color:#000 !important;display:flex;justify-content:space-between;padding:2px 8px;font-weight:bold;font-size:8.5pt;border-bottom:1px solid #000;">
        <span>تقرير إنتاج الوردية - الطباعة</span>
        <span>SHIFT PRODUCTION REPORT - PRINTING</span>
      </div>

      <table style="text-align:center;margin-bottom:2px;">
        <tr>
          <td style="width:12%;font-weight:bold;text-align:right;padding-right:4px !important;">رقم العقد:</td>
          <td style="width:38%;">${document.getElementById("prContract").value}</td>
          <td style="width:10%;font-weight:bold;">السنة:</td>
          <td style="width:40%;">${document.getElementById("prYear").value}</td>
        </tr>
      </table>

      <table style="text-align:center;margin-bottom:2px;">
        <tr>
          <td style="width:18%;">${document.getElementById("prDay").value}</td>
          <td style="width:10%;font-weight:bold;">اليوم<br>DAY</td>
          <td style="background:#a9d08e !important;font-weight:bold;" colspan="4">تصنيف الإصدار Edition Classification</td>
          <td style="background:#a9d08e !important;font-weight:bold;" colspan="4">الإصدار Edition</td>
        </tr>
        <tr>
          <td>${document.getElementById("prDate").value}</td>
          <td style="background:#a9d08e !important;font-weight:bold;">التاريخ<br>DATE</td>
          <td style="background:#bdd7ee !important;font-weight:bold;width:7%;">بدون<br>تحديد<br>${chk(cls === "بدون تحديد")}</td>
          <td style="background:#bdd7ee !important;font-weight:bold;width:7%;">حجاج<br>${chk(cls === "حجاج")}</td>
          <td style="background:#bdd7ee !important;font-weight:bold;width:7%;">تسويق<br>${chk(cls === "تسويق")}</td>
          <td style="background:#bdd7ee !important;font-weight:bold;width:7%;">وقف<br>${chk(cls === "وقف")}</td>
          <td style="background:#a9d08e !important;font-weight:bold;width:11%;">ملزمة<br>Sig.<br><b>${document.getElementById("prSig").value}</b></td>
          <td style="background:#a9d08e !important;font-weight:bold;width:11%;">رقمه<br>No.<br><b>${document.getElementById("prNo").value}</b></td>
          <td style="background:#a9d08e !important;font-weight:bold;width:11%;">نوعه<br>Type<br><b>${document.getElementById("prType").value}</b></td>
          <td style="background:#a9d08e !important;font-weight:bold;width:11%;">كود<br>Code<br><b>${document.getElementById("prCode").value}</b></td>
        </tr>
        <tr>
          <td>${document.getElementById("prSpeed").value}</td>
          <td style="font-weight:bold;">السرعة<br>SPEED</td>
          <td colspan="8"></td>
        </tr>
      </table>

      <table style="text-align:center;margin-bottom:3px;font-weight:bold;">
        <tr>
          <td style="width:12%;">الوردية:</td>
          <td style="width:16%;">صباح A.M ${chk(s === 0)}</td>
          <td style="width:16%;">مساء P.M ${chk(s === 1)}</td>
          <td style="width:18%;">ليل NIGHT ${chk(s === 2)}</td>
          <td style="width:12%;">SHIFT:</td>
          <td style="width:10%;">الآلة</td>
          <td style="width:16%;">${machineNames[m]} | MACHINE</td>
        </tr>
      </table>

      <div style="display:flex;gap:4px;margin-bottom:3px;align-items:stretch;">
        <div style="width:58%;">
          <table style="text-align:center;height:100%;">
            <thead>
              <tr style="background:#2f75b5 !important;color:#000 !important;">
                <th style="width:8%;">م<br>NO</th>
                <th style="width:45%;">الاسم<br>NAME</th>
                <th style="width:25%;">الزمن<br>TIME</th>
                <th style="width:22%;">رقم الكمبيوتر<br>COMP NO</th>
              </tr>
            </thead>
            <tbody>${crewRows}</tbody>
          </table>
        </div>
        <div style="width:42%;">
          <table style="text-align:center;height:100%;">
            <tr><td style="width:35%;font-weight:bold;font-size:8.5pt !important;">${document.getElementById("prStart").value || ""}</td><td style="background:#a9d08e !important;font-weight:bold;">العدد عند بداية الوردية<br>START SHIFT COUNTER</td></tr>
            <tr><td style="font-weight:bold;font-size:8.5pt !important;">${document.getElementById("prEnd").value || ""}</td><td style="background:#a9d08e !important;font-weight:bold;">العدد عند نهاية الوردية<br>END SHIFT COUNTER</td></tr>
            <tr><td style="font-weight:bold;font-size:8.5pt !important;">${document.getElementById("prTotal").innerText}</td><td style="background:#a9d08e !important;font-weight:bold;">إجمالي عدد الملازم المطبوعة<br>TOTAL PRINTED SIG</td></tr>
            <tr><td style="font-weight:bold;font-size:8.5pt !important;color:#15803d;">${document.getElementById("prGood").innerText}</td><td style="background:#a9d08e !important;font-weight:bold;">الملازم السليمة<br>GOOD SIG</td></tr>
            <tr><td style="font-weight:bold;font-size:8.5pt !important;color:#b91c1c;">${document.getElementById("prWaste").value || ""}</td><td style="background:#f8cbad !important;font-weight:bold;">الملازم التالفة<br>WASTE SIG</td></tr>
          </table>
        </div>
      </div>

      <table style="text-align:center;margin-bottom:3px;">
        <thead>
          <tr>
            <th style="width:12%;font-weight:bold;" rowspan="2">الوقت TIME</th>
            <th style="width:12%;" rowspan="2"></th>
            <th colspan="4">1</th><th colspan="4">2</th><th colspan="4">3</th><th colspan="4">4</th>
            <th style="width:6.5%;font-weight:bold;" rowspan="2">المجموع</th>
            <th style="width:6.5%;font-weight:bold;" rowspan="2">التالف</th>
          </tr>
          <tr style="font-size:4.5pt !important;background:#f2f2f2 !important;">
            ${Array.from({ length: 8 }, () => `<td>15</td><td>30</td><td>45</td><td>60</td>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${stopRows}
          <tr>
            <td colspan="34" style="border:none !important;"></td>
            <td style="font-weight:bold;background:#f2f2f2 !important;">المجموع<br>${fmtQ(totalQuartersAll)}</td>
            <td></td>
          </tr>
        </tbody>
      </table>

      <div style="border:1px solid #000;margin-bottom:6px;">
        <div style="background:#2f75b5 !important;color:#000 !important;padding:2px 6px;font-weight:bold;font-size:7.5pt;text-align:center;border-bottom:1px solid #000;">
          ملاحظات REMARKS
        </div>
        ${ruledLinesHtml}
      </div>

      <div style="display:flex;justify-content:space-between;font-size:8.5pt;font-weight:bold;padding:4px 12px 2px;">
        <span>قائد الآلة Operator</span>
        <span>رئيس القسم Section Head</span>
        <span>رئيس وحدة الطباعة Printing Unit Manager</span>
      </div>
    </div>
  `;
  window.print();
}
async function sendProReportToAdmin() {
  const m = document.getElementById("prMach").value;
  const s = +document.getElementById("prShift").value;
  const shiftNames = ["الصباح", "المساء", "الليل"];
  const machineName = (typeof machineNames !== "undefined" && machineNames[m]) ? machineNames[m] : `آلة ${+m + 1}`;
  
  const dateVal = document.getElementById("prDate")?.value || new Date().toLocaleDateString("ar-SA");
  const sig = document.getElementById("prSig")?.value || "—";
  const good = document.getElementById("prGood")?.innerText || "0";
  const waste = document.getElementById("prWaste")?.value || "0";
  const remarks = document.getElementById("prRemarks")?.value.trim() || "لا توجد ملاحظات";

  // حساب إجمالي وقت التوقفات
  let totalQuarters = 0;
  proGrid.forEach(row => totalQuarters += row.filter(Boolean).length);
  const stopTime = fmtQ(totalQuarters) || "0:00";

  // تجهيز ملخص التقرير بصيغة متوافقة مع قائمة تقارير المسؤول (appState.reports)
  const reportObj = {
    machine: `${machineName} - وردية ${shiftNames[s]}`,
    date: `${dateVal} (${new Date().toLocaleTimeString("ar-SA", { hour: '2-digit', minute: '2-digit' })})`,
    done: `الملزمة: ${sig} | السليم: ${good} | التوقفات: ${stopTime}`,
    dropped: `التالف: ${waste} | ملاحظات: ${remarks}`,
    // حفظ البيانات الخام كاملة للرجوع إليها أو طباعتها لاحقاً
    rawProData: {
      machineIdx: m,
      shiftIdx: s,
      contract: document.getElementById("prContract")?.value || "",
      year: document.getElementById("prYear")?.value || "",
      day: document.getElementById("prDay")?.value || "",
      date: dateVal,
      cls: document.getElementById("prClass")?.value || "",
      sig: sig,
      no: document.getElementById("prNo")?.value || "",
      type: document.getElementById("prType")?.value || "",
      code: document.getElementById("prCode")?.value || "",
      speed: document.getElementById("prSpeed")?.value || "",
      start: document.getElementById("prStart")?.value || "",
      end: document.getElementById("prEnd")?.value || "",
      waste: waste,
      remarks: remarks,
      grid: JSON.parse(JSON.stringify(proGrid))
    }
  };

  if (typeof appState === "undefined") {
    return alert("خطأ: قاعدة البيانات غير محملة.");
  }
  if (!Array.isArray(appState.reports)) {
    appState.reports = [];
  }

  // إضافة التقرير في أعلى القائمة
  appState.reports.unshift(reportObj);

  // تحديث واجهة التقارير والمزامنة مع السحابة ليصل للمسؤول فوراً
  if (typeof renderReports === "function") renderReports();
  if (typeof saveToCloud === "function") {
    await saveToCloud();
    alert("✅ تم حفظ التقرير وإرساله للمسؤول بنجاح!");
  } else {
    alert("⚠️ تم حفظ التقرير محلياً، لكن دالة المزامنة السحابية غير متوفرة.");
  }
}
// ربط تلقائي لزر الإرسال في صفحة التقرير وعرض التقارير في لوحة المسؤول
document.addEventListener("click", function () {
  // 1. إضافة زر الإرسال للمسؤول في صفحة التقرير إذا لم يكن موجوداً
  const repContainer = document.getElementById("shiftReportContainer");
  if (repContainer && repContainer.innerHTML.trim() !== "" && !document.getElementById("btnSendProToAdmin")) {
    const sendBtn = document.createElement("button");
    sendBtn.id = "btnSendProToAdmin";
    sendBtn.type = "button";
    sendBtn.className = "submit-btn";
    sendBtn.style.cssText = "background:#1e3a8a; color:#fff; margin-top:10px; font-weight:bold;";
    sendBtn.innerText = "📤 حفظ وإرسال التقرير للمسؤول";
    sendBtn.onclick = sendProReportToAdmin;
    repContainer.appendChild(sendBtn);
  }

  // 2. عرض التقارير المستلمة داخل لوحة المسؤول تلقائياً
  const adminPanel = document.getElementById("adminPanelView");
  if (adminPanel && adminPanel.style.display !== "none" && typeof appState !== "undefined" && Array.isArray(appState.reports)) {
    let incWrap = document.getElementById("adminProReportsBox");
    if (!incWrap) {
      incWrap = document.createElement("div");
      incWrap.id = "adminProReportsBox";
      incWrap.className = "item-card";
      incWrap.style.cssText = "margin-top:12px; border-top:3px solid #15803d;";
      adminPanel.appendChild(incWrap);
    }
    incWrap.innerHTML = `<strong style="color:#15803d;">📋 تقارير الإنتاج المستلمة (${appState.reports.length}):</strong>` +
      (appState.reports.length
        ? appState.reports.map(r => `<div class="item-card" style="border-right:4px solid #1e3a8a; margin-top:6px;"><strong>${r.machine}</strong> <small>(${r.date})</small><br>✅ ${r.done}<br>⚠️ ${r.dropped}</div>`).join("")
        : `<div style="color:#64748b; margin-top:6px;">لا توجد تقارير مرسلة حتى الآن.</div>`);
  }
});
// ربط زر (إرسال تقرير) الموجود في الواجهة بدالة الحفظ السحابي
document.addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (btn && btn.innerText.includes("إرسال تقرير")) {
    e.preventDefault();
    e.stopImmediatePropagation();
    sendProReportToAdmin();
  }
}, true);
// إضافة زر فتح وطباعة التقرير الكامل داخل بطاقات المسؤول
setInterval(function () {
  const adminPanel = document.getElementById("adminPanelView");
  if (!adminPanel || adminPanel.style.display === "none") return;
  if (typeof appState === "undefined" || !Array.isArray(appState.reports)) return;

  const incWrap = document.getElementById("adminProReportsBox");
  if (!incWrap) return;

  incWrap.innerHTML = `<strong style="color:#15803d;">📋 تقارير الإنتاج المستلمة (${appState.reports.length}):</strong>` +
    (appState.reports.length
      ? appState.reports.map((r, idx) => `
        <div class="item-card" style="border-right:4px solid #1e3a8a; margin-top:8px;">
          <strong>${r.machine}</strong> <small>(${r.date})</small><br>
          ✅ ${r.done}<br>
          ⚠️ ${r.dropped}
          ${r.rawProData ? `<div style="margin-top:8px; display:flex; gap:6px;">
            <button type="button" class="sm-btn" style="background:#15803d; flex:1; padding:8px; font-weight:bold;" onclick="openSavedProReport(${idx})">👁️ فتح وطباعة التقرير الكامل</button>
            <button type="button" class="del-btn" style="padding:8px 12px;" onclick="if(confirm('حذف هذا التقرير؟')){appState.reports.splice(${idx},1); if(typeof saveToCloud==='function')saveToCloud();}">🗑️</button>
          </div>` : ""}
        </div>`).join("")
      : `<div style="color:#64748b; margin-top:6px;">لا توجد تقارير مرسلة حتى الآن.</div>`);
}, 1500);

function openSavedProReport(idx) {
  const rep = appState.reports[idx];
  if (!rep || !rep.rawProData) return alert("بيانات التقرير التفصيلية غير متوفرة.");
  const d = rep.rawProData;

  openShiftReport();

  setTimeout(() => {
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ""; };
    setVal("prMach", d.machineIdx);
    setVal("prShift", d.shiftIdx);
    setVal("prContract", d.contract);
    setVal("prYear", d.year);
    setVal("prDay", d.day);
    setVal("prDate", d.date);
    setVal("prClass", d.cls);
    setVal("prSig", d.sig);
    setVal("prNo", d.no);
    setVal("prType", d.type);
    setVal("prCode", d.code);
    setVal("prSpeed", d.speed);
    setVal("prStart", d.start);
    setVal("prEnd", d.end);
    setVal("prWaste", d.waste);
    setVal("prRemarks", d.remarks);

    if (typeof fillProCrew === "function") fillProCrew();
    if (typeof calcProSigs === "function") calcProSigs();

    if (Array.isArray(d.grid)) {
      proGrid = JSON.parse(JSON.stringify(d.grid));
      let totalQ = 0;
      for (let r = 0; r < 17; r++) {
        let rSum = 0;
        for (let c = 0; c < 32; c++) {
          const on = !!proGrid[r][c];
          if (on) rSum++;
          const td = document.getElementById(`pc_${r}_${c}`);
          if (td) {
            td.style.background = on ? "#dc2626" : "";
            td.style.color = on ? "#fff" : "";
          }
        }
        totalQ += rSum;
        const rEl = document.getElementById(`psum_${r}`);
        if (rEl) rEl.innerText = fmtQ(rSum) || "0:00";
      }
      const gEl = document.getElementById("proGrandTime");
      if (gEl) {
        gEl.innerText = `${fmtQ(totalQ) || "0:00"} / 8:00 ساعات`;
        gEl.style.color = totalQ === 32 ? "#15803d" : "#dc2626";
      }
    }
  }, 150);
}
