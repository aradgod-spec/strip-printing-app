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
  { ar: "تمسيح بلانشية", en: "Clen Blanket" },
  { ar: "تغيير ملزمة", en: "Chang Sig" },
  { ar: "سحب بروفة", en: "Proof" },
  { ar: "أخرى", en: "Others" }
];

let proGrid = Array.from({ length: 16 }, () => Array(32).fill(false));

function openShiftReport() {
  openView("shiftReportView");
  buildProReportUI();
}

function fmtQ(q) {
  if (!q) return "0:00";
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
  if (rEl) rEl.innerText = fmtQ(rSum);

  let totalQ = 0;
  proGrid.forEach(row => totalQ += row.filter(Boolean).length);
  const gEl = document.getElementById("proGrandTime");
  if (gEl) {
    gEl.innerText = `${fmtQ(totalQ)} / 8:00 ساعات`;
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
      <td id="psum_${r}" style="font-weight:800;font-size:0.74rem;text-align:center;padding:4px;background:#f8fafc;min-width:44px;">${fmtQ(proGrid[r].filter(Boolean).length)}</td>
    </tr>`;
  }).join("");

  box.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <div><label style="font-size:0.74rem;font-weight:700;">الآلة (MACHINE):</label>
        <select id="prMach" onchange="fillProCrew()"><option value="0">آلة كومباكتا 1</option><option value="1">آلة كومباكتا 2</option><option value="2">آلة الروتمان</option></select>
      </div>
      <div><label style="font-size:0.74rem;font-weight:700;">الوردية (SHIFT):</label>
        <select id="prShift" onchange="fillProCrew()"><option value="0">صباح A.M</option><option value="1">مساء P.M</option><option value="2">ليل NIGHT</option></select>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
      <div><label style="font-size:0.72rem;">اليوم:</label><input type="text" id="prDay" placeholder="الخميس" /></div>
      <div><label style="font-size:0.72rem;">التاريخ:</label><input type="date" id="prDate" /></div>
      <div><label style="font-size:0.72rem;">السرعة:</label><input type="text" id="prSpeed" placeholder="35000" /></div>
    </div>

    <div style="background:#dcfce7;padding:6px;border-radius:8px;margin-bottom:8px;">
      <strong style="font-size:0.75rem;color:#15803d;">بيانات الإصدار (Edition) والتصنيف:</strong>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:4px;">
        <input type="text" id="prCode" placeholder="كود Code" /><input type="text" id="prType" placeholder="نوعه Type" />
        <input type="text" id="prNo" placeholder="رقمه No." /><input type="text" id="prSig" placeholder="ملزمة Sig." />
      </div>
      <select id="prClass" style="margin-bottom:0;"><option value="بدون تحديد">تصنيف الإصدار: بدون تحديد</option><option value="وقف">وقف</option><option value="تسويق">تسويق</option><option value="حجاج">حجاج</option></select>
    </div>

    <div style="background:#eff6ff;padding:6px;border-radius:8px;margin-bottom:8px;">
      <strong style="font-size:0.75rem;color:#1e3a8a;">الطاقم المعبأ تلقائياً من الجدول:</strong>
      <div id="prCrewBox" style="font-size:0.73rem;margin-top:4px;"></div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <div><label style="font-size:0.72rem;">بداية الوردية:</label><input type="number" id="prStart" oninput="calcProSigs()" placeholder="0" /></div>
      <div><label style="font-size:0.72rem;">نهاية الوردية:</label><input type="number" id="prEnd" oninput="calcProSigs()" placeholder="0" /></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;background:#f8fafc;padding:6px;border-radius:8px;border:1px solid var(--border);margin-bottom:8px;text-align:center;">
      <div><small>الإجمالي</small><br><strong id="prTotal" style="color:var(--primary);">0</strong></div>
      <div><small>التالف</small><input type="number" id="prWaste" oninput="calcProSigs()" placeholder="0" style="text-align:center;margin:2px 0;" /></div>
      <div><small>السليم</small><br><strong id="prGood" style="color:var(--green);">0</strong></div>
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
    <textarea id="prRemarks" rows="2" placeholder="اكتب ملاحظات الوردية..."></textarea>

    <button class="submit-btn" style="background:#15803d;" onclick="printProSingleA4()">🖨️ طباعة / حفظ PDF في صفحة A4 واحدة</button>
  `;

  document.getElementById("prMach").value = currentMachine;
  document.getElementById("prShift").value = currentShift;
  document.getElementById("prDate").valueAsDate = new Date();
  fillProCrew();
}

function getProCrew() {
  const m = document.getElementById("prMach").value, s = document.getElementById("prShift").value;
  let list = [];
  roleHeaders.forEach(r => (appState.schedule[`m${m}_s${s}_${r.key}`] || []).forEach(e => list.push({ name: e.name, comp: e.comp, role: r.title })));
  return list.slice(0, 12);
}

function fillProCrew() {
  const c = getProCrew(), b = document.getElementById("prCrewBox");
  if (b) b.innerHTML = c.length ? c.map((x, i) => `<div>${i + 1}. <b>${x.name}</b> (<code>${x.comp}</code>)</div>`).join("") : `<span style="color:#b91c1c;">لا يوجد موظفون معيّنون في هذه الآلة والوردية.</span>`;
}

function calcProSigs() {
  const s = +document.getElementById("prStart").value || 0, e = +document.getElementById("prEnd").value || 0, w = +document.getElementById("prWaste").value || 0;
  const tot = Math.max(0, e - s), gd = Math.max(0, tot - w);
  document.getElementById("prTotal").innerText = tot.toLocaleString();
  document.getElementById("prGood").innerText = gd.toLocaleString();
}

function printProSingleA4() {
  const m = document.getElementById("prMach").value, s = document.getElementById("prShift").value;
  const sLbl = ["صباح A.M", "مساء P.M", "ليل NIGHT"][s], crew = getProCrew();

  const crewRows = Array.from({ length: 12 }, (_, i) => {
    const emp = crew[i] || { name: "", comp: "" };
    return `<tr><td style="background:#86efac;font-weight:bold;">${i + 1}</td><td>${emp.name}</td><td>${(appState.shiftTimes[s] || "").split("(")[0]}</td><td>${emp.comp}</td></tr>`;
  }).join("");

  const stopRows = proStops.map((st, r) => {
    const cells = Array.from({ length: 32 }, (_, c) => {
      const lbl = [15, 30, 45, 60][c % 4], on = proGrid[r][c];
      return `<td style="font-size:5pt;padding:0.5px;background:${on ? '#dc2626 !important' : '#fff'};color:${on ? '#fff !important' : '#555'};border-left:${c % 4 === 3 ? '1.5px solid #000' : '0.5px solid #999'};">${lbl}</td>`;
    }).join("");
    return `<tr><td style="background:#a9d08e !important;font-weight:bold;text-align:right;">${st.ar}</td><td style="background:#8ea9db !important;font-weight:bold;text-align:left;">${st.en}</td>${cells}<td style="font-weight:bold;">${fmtQ(proGrid[r].filter(Boolean).length)}</td></tr>`;
  }).join("");

  const area = getPrintArea();
  area.innerHTML = `
    <div style="border:2px solid #000;padding:4px;font-family:Tahoma,sans-serif;direction:rtl;background:#fff;color:#000;">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #15803d;padding-bottom:2px;margin-bottom:3px;">
        <div style="font-size:8pt;"><b>دائرة الإنتاج</b> - وحدة الطباعة</div>
        <div style="text-align:center;"><b style="font-size:10.5pt;color:#15803d;">مجمع الملك فهد لطباعة المصحف الشريف</b> — <span style="background:#5b9bd5;color:#fff;padding:1px 8px;font-size:8pt;font-weight:bold;">تقرير إنتاج الوردية - الطباعة</span></div>
        <div style="font-size:8pt;"><b>رؤية 2030</b></div>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:7pt;text-align:center;margin-bottom:3px;">
        <tr><td style="background:#a9d08e;border:1px solid #000;"><b>اليوم</b></td><td style="border:1px solid #000;">${document.getElementById("prDay").value}</td><td style="background:#a9d08e;border:1px solid #000;" colspan="4"><b>الإصدار</b> | التصنيف: <b>${document.getElementById("prClass").value}</b></td></tr>
        <tr><td style="background:#a9d08e;border:1px solid #000;"><b>التاريخ</b></td><td style="border:1px solid #000;">${document.getElementById("prDate").value}</td><td style="border:1px solid #000;">كود: <b>${document.getElementById("prCode").value}</b></td><td style="border:1px solid #000;">نوعه: <b>${document.getElementById("prType").value}</b></td><td style="border:1px solid #000;">رقمه: <b>${document.getElementById("prNo").value}</b></td><td style="border:1px solid #000;">ملزمة: <b>${document.getElementById("prSig").value}</b></td></tr>
        <tr><td style="background:#a9d08e;border:1px solid #000;"><b>السرعة</b></td><td style="border:1px solid #000;">${document.getElementById("prSpeed").value}</td><td style="background:#a9d08e;border:1px solid #000;"><b>الآلة</b></td><td style="border:1px solid #000;"><b>${machineNames[m]}</b></td><td style="background:#a9d08e;border:1px solid #000;"><b>الوردية</b></td><td style="border:1px solid #000;"><b>${sLbl}</b></td></tr>
      </table>

      <div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:4px;margin-bottom:3px;">
        <table style="width:100%;border-collapse:collapse;font-size:6.5pt;text-align:center;">
          <thead><tr style="background:#5b9bd5;color:#fff;"><th style="border:1px solid #000;">NO</th><th style="border:1px solid #000;">الاسم NAME</th><th style="border:1px solid #000;">الزمن</th><th style="border:1px solid #000;">رقم الكمبيوتر</th></tr></thead>
          <tbody>${crewRows}</tbody>
        </table>
        <table style="width:100%;border-collapse:collapse;font-size:7pt;text-align:center;">
          <tr style="background:#a9d08e;"><td style="border:1px solid #000;"><b>بداية الوردية</b></td><td style="border:1px solid #000;font-weight:bold;">${document.getElementById("prStart").value || 0}</td></tr>
          <tr style="background:#a9d08e;"><td style="border:1px solid #000;"><b>نهاية الوردية</b></td><td style="border:1px solid #000;font-weight:bold;">${document.getElementById("prEnd").value || 0}</td></tr>
          <tr style="background:#a9d08e;"><td style="border:1px solid #000;"><b>إجمالي المطبوع</b></td><td style="border:1px solid #000;font-weight:bold;">${document.getElementById("prTotal").innerText}</td></tr>
          <tr style="background:#a9d08e;"><td style="border:1px solid #000;"><b>الملازم السليمة</b></td><td style="border:1px solid #000;font-weight:bold;color:#15803d;">${document.getElementById("prGood").innerText}</td></tr>
          <tr style="background:#f4b084;"><td style="border:1px solid #000;"><b>الملازم التالفة</b></td><td style="border:1px solid #000;font-weight:bold;color:#b91c1c;">${document.getElementById("prWaste").value || 0}</td></tr>
        </table>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:6.5pt;text-align:center;margin-bottom:3px;">
        <thead><tr style="background:#d9e1f2;"><th style="border:1px solid #000;">البيان</th><th style="border:1px solid #000;">TIME</th><th colspan="4" style="border:1px solid #000;">1</th><th colspan="4" style="border:1px solid #000;">2</th><th colspan="4" style="border:1px solid #000;">3</th><th colspan="4" style="border:1px solid #000;">4</th><th colspan="4" style="border:1px solid #000;">5</th><th colspan="4" style="border:1px solid #000;">6</th><th colspan="4" style="border:1px solid #000;">7</th><th colspan="4" style="border:1px solid #000;">8</th><th style="border:1px solid #000;">المجموع</th></tr></thead>
        <tbody>${stopRows}</tbody>
      </table>

      <div style="border:1px solid #000;padding:2px 4px;font-size:7.5pt;margin-bottom:4px;">
        <b>ملاحظات REMARKS:</b> ${document.getElementById("prRemarks").value}
      </div>

      <div style="display:flex;justify-content:space-between;font-size:8pt;font-weight:bold;padding:0 10px;">
        <span>قائد الآلة: ................</span><span>رئيس القسم: ................</span><span>رئيس وحدة الطباعة: ................</span>
      </div>
    </div>
  `;
  window.print();
}

