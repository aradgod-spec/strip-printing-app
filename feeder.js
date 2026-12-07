let feederReelsRows = Array.from({ length: 7 }, () => ({
  bobiner: "",
  secCode: "",
  reelNo: "",
  wtReel: "",
  wasteReel: "",
  usedWt: "",
  remainWt: "",
  remarks: ""
}));

function addFeederRow(silent) {
  feederReelsRows.push({
    bobiner: "",
    secCode: "",
    reelNo: "",
    wtReel: "",
    wasteReel: "",
    usedWt: "",
    remainWt: "",
    remarks: ""
  });
  if (!silent) {
    renderFeederRowsOnly();
  }
}

function handleFeederCellInput(idx, field, val) {
  if (!feederReelsRows[idx]) return;
  feederReelsRows[idx][field] = val;

  if (field === "wtReel" || field === "wasteReel") {
    calcFeederTotals();
  }

  // إضافة صف جديد تلقائياً بمجرد الكتابة في الصف الأخير
  if (idx === feederReelsRows.length - 1 && val.trim() !== "") {
    addFeederRow(false);
  }
}

function renderFeederRowsOnly() {
  const tbody = document.getElementById("feederReelsTbody");
  if (!tbody) return;

  tbody.innerHTML = feederReelsRows.map((row, idx) => `
    <tr>
      <td style="background:#e2e8f0; font-weight:bold; padding:3px; border:1px solid #475569; text-align:center;">${idx + 1}</td>
      <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.bobiner}" oninput="handleFeederCellInput(${idx}, 'bobiner', this.value)" placeholder="الاسم" style="margin:0; padding:4px; font-size:0.75rem; border:none;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.secCode}" oninput="handleFeederCellInput(${idx}, 'secCode', this.value)" placeholder="كود" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.reelNo}" oninput="handleFeederCellInput(${idx}, 'reelNo', this.value)" placeholder="رقم البكرة" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.wtReel}" oninput="handleFeederCellInput(${idx}, 'wtReel', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.wasteReel}" oninput="handleFeederCellInput(${idx}, 'wasteReel', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.usedWt}" oninput="handleFeederCellInput(${idx}, 'usedWt', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.remainWt}" oninput="handleFeederCellInput(${idx}, 'remainWt', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
      <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.remarks}" oninput="handleFeederCellInput(${idx}, 'remarks', this.value)" placeholder="ملاحظة" style="margin:0; padding:4px; font-size:0.75rem; border:none;" /></td>
    </tr>
  `).join("");
}

function renderFeeder() {
  const box = document.getElementById("feederContainer");
  if (!box) return;

  const orders = (typeof appState !== "undefined" && Array.isArray(appState.feederOrders)) ? appState.feederOrders : new Array();

  box.innerHTML = `
    <div class="item-card" style="border-right:4px solid #15803d; margin-bottom:12px;">
      <div style="text-align:center; background:#cbd5e1; color:#0f172a; padding:6px; border-radius:6px; margin-bottom:8px; border:1px solid #475569;">
        <strong style="font-size:0.95rem;">📄 بكرات الورق المستعملة في الملزمة</strong><br>
        <small style="font-weight:bold;">LIST OF USED REELS / SIG</small>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">التاريخ DATE:</label>
          <input type="text" id="fdDate" value="${new Date().toISOString().slice(0, 10)}" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">كمية الملزمة QUANTITY OF SIG:</label>
          <input type="number" id="fdQtySig" placeholder="مثال: 210120" oninput="calcFeederTotals()" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">الإصدار ورقم الطبعة EDITION ISSUE:</label>
          <input type="text" id="fdEdition" placeholder="مثال: المصحف الجيب 36جم - 01/08" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">وزن الورق السليم WEIGH OF SOUND PAPER:</label>
          <input type="number" id="fdSoundWt" placeholder="مثال: 4480" oninput="calcFeederTotals()" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">رقم الورق المستعمل ITEM NUMBER:</label>
          <input type="text" id="fdItemNo" placeholder="مثال: 15-110-117" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">وزن البكرات المستخدمة USED REELS WEIGHT:</label>
          <input type="number" id="fdUsedReelsWt" placeholder="يحسب تلقائياً أو أدخله" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">الآلة MACHINE:</label>
          <select id="fdMachine">
            <option value="Rotoman">Rotoman (الروتمان)</option>
            <option value="Compacta 1">Compacta 1 (كومباكتا 1)</option>
            <option value="Compacta 2">Compacta 2 (كومباكتا 2)</option>
          </select>
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">وزن الورق التالف WEIGH OF WASTE PAPER:</label>
          <input type="number" id="fdWastePaperWt" placeholder="يحسب تلقائياً" oninput="calcFeederTotals()" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">الوزن النوعي للورق GRAMAGE:</label>
          <input type="text" id="fdGramage" value="36Gram" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">نسبة التلف PERCENTAGE:</label>
          <input type="text" id="fdWastePct" readonly style="background:#f1f5f9; font-weight:bold; color:#dc2626;" placeholder="0%" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">عرض الورق (سم) WIDTH OF PAPER:</label>
          <input type="text" id="fdWidth" value="94 Cm" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">رقم الملزمة SIG NO:</label>
          <input type="text" id="fdSigNo" placeholder="مثال: 1" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">وزن الملزمة بالجرام WEIGHT PER SIG (gm):</label>
          <input type="text" id="fdSigWtGm" value="21.32" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">اسم مسجل نسبة التلف NAME OF WASTE:</label>
          <input type="text" id="fdWasteRecorder" placeholder="الاسم..." />
        </div>
      </div>

      <div style="overflow-x:auto; border:1.5px solid #334155; border-radius:6px; margin-bottom:6px;">
        <table style="border-collapse:collapse; width:100%; min-width:680px; background:#fff; color:#0f172a; font-size:0.72rem;">
          <thead>
            <tr style="background:#cbd5e1; font-weight:bold; text-align:center;">
              <th rowspan="2" style="border:1px solid #475569; width:28px;">م<br>NO</th>
              <th rowspan="2" style="border:1px solid #475569; width:95px;">منظم الورق<br>NAME OF BOBINER</th>
              <th rowspan="2" style="border:1px solid #475569; width:55px;">رقم البكرة في القسم<br>SEC.CODE</th>
              <th rowspan="2" style="border:1px solid #475569; width:95px;">رقم البكرة من الشركة<br>REEL NO.</th>
              <th rowspan="2" style="border:1px solid #475569; width:60px;">وزن البكرة<br>WT. REEL</th>
              <th rowspan="2" style="border:1px solid #475569; width:60px;">تالف البكرة (كجم)<br>WASTE PER REEL</th>
              <th colspan="2" style="border:1px solid #475569;">وزن البكرة عند نهاية الملزمة</th>
              <th rowspan="2" style="border:1px solid #475569; width:95px;">ملاحظات<br>REMARKS</th>
            </tr>
            <tr style="background:#e2e8f0; font-weight:bold; text-align:center;">
              <th style="border:1px solid #475569; width:60px;">المستعمل<br>USED</th>
              <th style="border:1px solid #475569; width:60px;">المتبقي<br>REMAIN</th>
            </tr>
          </thead>
          <tbody id="feederReelsTbody"></tbody>
        </table>
      </div>

      <button type="button" class="sm-btn" style="background:#0284c7; width:100%; padding:7px; margin-bottom:10px; font-weight:bold;" onclick="addFeederRow(false)">
        ➕ إضافة صف جديد للجدول (كما يُضاف تلقائياً عند الكتابة في الصف الأخير)
      </button>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">رئيس القسم (Section Head):</label>
          <input type="text" id="fdSecHead" value="سعود الحربي" />
        </div>
        <div>
          <label style="font-size:0.72rem; font-weight:bold;">مدير الطباعة (Printing Manager):</label>
          <input type="text" id="fdPrintMgr" value="طلال الحازمي" />
        </div>
      </div>

      <button type="button" class="submit-btn" style="background:#15803d; font-size:0.9rem; padding:11px;" onclick="saveAndSendFeederCard()">
        💾 حفظ البطاقة وإرسالها لتقرير الإنتاج والمسؤول معاً
      </button>
      <button type="button" class="submit-btn" style="background:#1e3a8a; margin-top:6px;" onclick="printFeederCardA4()">
        🖨️ طباعة / حفظ البطاقة A4 كما هي بالضبط
      </button>
    </div>

    <div class="item-card" style="border-right:4px solid #0284c7;">
      <strong style="color:#0284c7;">📥 الطلبات الواردة من قائد الآلة (${orders.length}):</strong>
      ${orders.map((o, idx) => `
        <div class="item-card" style="border-right:4px solid ${o.done ? '#15803d' : '#d97706'}; margin-top:6px;">
          <div style="display:flex; justify-content:space-between;">
            <strong>${o.machine}</strong>
            <small>${o.done ? 'تم التجهيز ✅' : 'قيد الانتظار ⏳'}</small>
          </div>
          <div>الورق: <b>${o.paper}</b> | الكمية: <b>${o.qty}</b></div>
          ${o.note ? `<div>ملاحظة: ${o.note}</div>` : ""}
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
            <small style="color:var(--muted);">${o.date}</small>
            ${!o.done ? `<button type="button" class="sm-btn" style="background:#15803d;" onclick="markFeederOrderDone(${idx})">✅ تم التجهيز</button>` : ""}
          </div>
        </div>`).join("") || `<div class="item-card" style="margin-top:6px;">لا توجد طلبات واردة حالياً.</div>`}
    </div>
  `;

  renderFeederRowsOnly();
}

function calcFeederTotals() {
  let sumReelWt = 0;
  let sumWasteReel = 0;
  feederReelsRows.forEach(r => {
    sumReelWt += (+r.wtReel || 0);
    sumWasteReel += (+r.wasteReel || 0);
  });

  const usedEl = document.getElementById("fdUsedReelsWt");
  if (usedEl && sumReelWt > 0) usedEl.value = sumReelWt;

  const wasteEl = document.getElementById("fdWastePaperWt");
  if (wasteEl && sumWasteReel > 0) wasteEl.value = sumWasteReel;

  const soundWt = +document.getElementById("fdSoundWt")?.value || 0;
  const wasteWt = +document.getElementById("fdWastePaperWt")?.value || 0;
  const totalPaper = soundWt + wasteWt;
  const pct = totalPaper > 0 ? ((wasteWt / totalPaper) * 100).toFixed(2) + "%" : "0%";

  const pctEl = document.getElementById("fdWastePct");
  if (pctEl) pctEl.value = pct;
}

function collectFeederCardData() {
  return {
    date: document.getElementById("fdDate")?.value || "",
    qtySig: document.getElementById("fdQtySig")?.value || "",
    edition: document.getElementById("fdEdition")?.value || "",
    soundWt: document.getElementById("fdSoundWt")?.value || "",
    itemNo: document.getElementById("fdItemNo")?.value || "",
    usedReelsWt: document.getElementById("fdUsedReelsWt")?.value || "",
    machine: document.getElementById("fdMachine")?.value || "",
    wastePaperWt: document.getElementById("fdWastePaperWt")?.value || "",
    gramage: document.getElementById("fdGramage")?.value || "",
    wastePct: document.getElementById("fdWastePct")?.value || "",
    width: document.getElementById("fdWidth")?.value || "",
    sigNo: document.getElementById("fdSigNo")?.value || "",
    sigWtGm: document.getElementById("fdSigWtGm")?.value || "",
    wasteRecorder: document.getElementById("fdWasteRecorder")?.value || "",
    secHead: document.getElementById("fdSecHead")?.value || "",
    printMgr: document.getElementById("fdPrintMgr")?.value || "",
    rows: JSON.parse(JSON.stringify(feederReelsRows))
  };
}

async function saveAndSendFeederCard() {
  const data = collectFeederCardData();
  if (typeof appState === "undefined") return alert("قاعدة البيانات غير جاهزة");

  if (!Array.isArray(appState.feederCards)) appState.feederCards = new Array();
  if (!Array.isArray(appState.reports)) appState.reports = new Array();

  appState.feederCards.unshift({
    id: Date.now(),
    timestamp: new Date().toLocaleString("ar-SA"),
    lockedReadOnly: true,
    cardData: data
  });

  const activeReels = data.rows.filter(r => r.reelNo || r.bobiner).length;
  appState.reports.unshift({
    machine: `🎞️ بطاقة بكرات الورق (وحدة التغذية): ${data.machine} - ملزمة ${data.sigNo || "—"}`,
    date: `${data.date} (${new Date().toLocaleTimeString("ar-SA", { hour: '2-digit', minute: '2-digit' })})`,
    done: `الإصدار: ${data.edition || "—"} | كمية الملزمة: ${data.qtySig || "0"} | عدد البكرات: ${activeReels}`,
    dropped: `الورق السليم: ${data.soundWt || "0"} | التالف: ${data.wastePaperWt || "0"} (${data.wastePct || "0%"})`,
    feederCardData: data
  });

  if (typeof renderReports === "function") renderReports();
  if (typeof saveToCloud === "function") {
    await saveToCloud();
    alert("✅ تم حفظ البطاقة كما هي وإرسالها إلى تقرير الإنتاج (للقراءة فقط) وإلى المسؤول في نفس الوقت!");
  }
}

function printFeederCardA4(customData) {
  const d = customData || collectFeederCardData();

  let fStyle = document.getElementById("feederA4PrintStyle");
  if (!fStyle) {
    fStyle = document.createElement("style");
    fStyle.id = "feederA4PrintStyle";
    document.head.appendChild(fStyle);
  }
  fStyle.innerHTML = `@page { size: A4 portrait; margin: 4mm; } @media print { html, body { width: 202mm !important; height: 289mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; } body * { visibility: hidden !important; } #a4PrintSheet, #a4PrintSheet * { visibility: visible !important; } #a4PrintSheet { display: block !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 202mm !important; padding: 2mm !important; background: #fff !important; color: #000 !important; box-sizing: border-box !important; } #a4PrintSheet table { width: 100% !important; border-collapse: collapse !important; table-layout: fixed !important; } #a4PrintSheet th, #a4PrintSheet td { border: 1px solid #000 !important; padding: 2px 3px !important; font-size: 7.5pt !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }`;

  let area = document.getElementById("a4PrintSheet");
  if (!area) {
    area = document.createElement("div");
    area.id = "a4PrintSheet";
    document.body.appendChild(area);
  }

  const totalPrintRows = Math.max(18, (d.rows && d.rows.length) ? d.rows.length : 18);
  const rowsPrintHtml = Array.from({ length: totalPrintRows }, (_, i) => {
    const r = (d.rows && d.rows[i]) ? d.rows[i] : {};
    return `<tr style="text-align:center; height:17px;">
      <td style="background:#a6a6a6 !important; font-weight:bold;">${i + 1}</td>
      <td>${r.bobiner || ""}</td>
      <td>${r.secCode || ""}</td>
      <td>${r.reelNo || ""}</td>
      <td>${r.wtReel || ""}</td>
      <td>${r.wasteReel || ""}</td>
      <td>${r.usedWt || ""}</td>
      <td>${r.remainWt || ""}</td>
      <td>${r.remarks || ""}</td>
    </tr>`;
  }).join("");

  area.innerHTML = `
    <div style="border:1.5px solid #000; padding:4px; font-family:Tahoma,sans-serif; direction:rtl; background:#fff; color:#000;">
      <div style="text-align:center; font-weight:bold; font-size:13pt; margin-bottom:3px;">مجمع الملك فهد لطباعة المصحف الشريف</div>
      <table style="text-align:center; font-weight:bold; margin-bottom:2px; background:#d9d9d9 !important;">
        <tr>
          <td style="width:25%;">الدائرة : الإنتاج</td>
          <td style="width:25%;">الوحدة : الطباعة</td>
          <td style="width:30%;">القسم : الطباعة الشريطية</td>
          <td style="width:20%;">صفحة : 1 / 1</td>
        </tr>
      </table>
      <div style="background:#a6a6a6 !important; text-align:center; font-weight:bold; padding:3px; border:1px solid #000; border-bottom:none;">
        بكرات الورق المستعملة في الملزمة<br><span style="font-size:8.5pt;">LIST OF USED REELS / SIG</span>
      </div>
      <table style="text-align:center; margin-bottom:3px;">
        <tr>
          <td style="width:22%; background:#a6a6a6 !important; font-weight:bold;">التاريخ<br>DATE</td>
          <td style="width:28%; font-weight:bold;">${d.date || ""}</td>
          <td style="width:25%; background:#a6a6a6 !important; font-weight:bold;">كمية الملزمة<br>QUANTITY OF SIG</td>
          <td style="width:25%; font-weight:bold;">${d.qtySig || ""}</td>
        </tr>
        <tr>
          <td style="background:#a6a6a6 !important; font-weight:bold;">الاصدار و رقم الطبعة<br>EDITION ISSUE</td>
          <td style="font-weight:bold;">${d.edition || ""}</td>
          <td style="background:#a6a6a6 !important; font-weight:bold;">وزن الورق السليم<br>WEIGH OF SOUND PAPER</td>
          <td style="font-weight:bold;">${d.soundWt || ""}</td>
        </tr>
        <tr>
          <td style="background:#a6a6a6 !important; font-weight:bold;">رقم الورق المستعمل<br>ITEM NUMBER</td>
          <td style="font-weight:bold;">${d.itemNo || ""}</td>
          <td style="background:#a6a6a6 !important; font-weight:bold;">وزن البكرات المستخدمة<br>USED REELS WEIGHT</td>
          <td style="font-weight:bold;">${d.usedReelsWt || ""}</td>
        </tr>
        <tr>
          <td style="background:#a6a6a6 !important; font-weight:bold;">الآلة<br>MACHINE</td>
          <td style="font-weight:bold;">${d.machine || ""}</td>
          <td style="background:#a6a6a6 !important; font-weight:bold;">وزن الورق التالف<br>WEIGH OF WASTE PAPER</td>
          <td style="font-weight:bold;">${d.wastePaperWt || ""}</td>
        </tr>
        <tr>
          <td style="background:#a6a6a6 !important; font-weight:bold;">الوزن النوعي للورق بالجرام<br>GRAMAGE</td>
          <td style="font-weight:bold;">${d.gramage || ""}</td>
          <td style="background:#a6a6a6 !important; font-weight:bold;">نسبة التلف<br>PERCENTAGE</td>
          <td style="font-weight:bold;">${d.wastePct || ""}</td>
        </tr>
        <tr>
          <td style="background:#a6a6a6 !important; font-weight:bold;">عرض الورق ( سم )<br>WIDTH OF PAPER</td>
          <td style="font-weight:bold;">${d.width || ""}</td>
          <td style="background:#a6a6a6 !important; font-weight:bold;">رقم الملزمة<br>SIG NO</td>
          <td style="font-weight:bold;">${d.sigNo || ""}</td>
        </tr>
        <tr>
          <td style="background:#a6a6a6 !important; font-weight:bold;">وزن الملزمة بالجرام<br>WEIGHT PER SIG (gm)</td>
          <td style="font-weight:bold;">${d.sigWtGm || ""}</td>
          <td style="background:#a6a6a6 !important; font-weight:bold;">اسم مسجل نسبة التلف<br>NAME OF WASTE</td>
          <td style="font-weight:bold;">${d.wasteRecorder || ""}</td>
        </tr>
      </table>
      <table style="text-align:center; margin-bottom:3px;">
        <thead>
          <tr style="background:#a6a6a6 !important; font-weight:bold;">
            <th rowspan="2" style="width:4%;">م<br>NO</th>
            <th rowspan="2" style="width:15%;">منظم الورق<br>NAME OF BOBINER</th>
            <th rowspan="2" style="width:8%;">رقم البكرة في القسم<br>SEC.CODE</th>
            <th rowspan="2" style="width:16%;">رقم البكرة من الشركة<br>REEL NO.</th>
            <th rowspan="2" style="width:9%;">وزن البكرة<br>WT. REEL</th>
            <th rowspan="2" style="width:10%;">تالف البكرة ( كجم )<br>WASTE PER REEL</th>
            <th colspan="2" style="width:18%;">وزن البكرة عند نهاية الملزمة</th>
            <th rowspan="2" style="width:20%;">ملاحظات<br>REMARKS</th>
          </tr>
          <tr style="background:#a6a6a6 !important; font-weight:bold;">
            <th>المستعمل<br>USED</th>
            <th>المتبقي<br>REMAIN</th>
          </tr>
        </thead>
        <tbody>${rowsPrintHtml}</tbody>
      </table>
      <table style="text-align:center; font-weight:bold; background:#a6a6a6 !important;">
        <tr>
          <td style="width:14%;">رئيس القسم</td>
          <td style="width:20%; background:#fff !important;">${d.secHead || ""}</td>
          <td style="width:16%;">Section head</td>
          <td style="width:14%;">مدير الطباعة</td>
          <td style="width:20%; background:#fff !important;">${d.printMgr || ""}</td>
          <td style="width:16%;">Printing Manager</td>
        </tr>
        <tr>
          <td>التوقيع :</td>
          <td style="background:#fff !important; height:18px;"></td>
          <td>SIGNATURE</td>
          <td>التوقيع :</td>
          <td style="background:#fff !important; height:18px;"></td>
          <td>SIGNATURE</td>
        </tr>
      </table>
    </div>
  `;
  window.print();
}

function markFeederOrderDone(idx) {
  if (appState && appState.feederOrders && appState.feederOrders[idx]) {
    appState.feederOrders[idx].done = true;
    renderFeeder();
    if (typeof saveToCloud === "function") saveToCloud();
  }
}

setInterval(function () {
  const fv = document.getElementById("feederView");
  const fc = document.getElementById("feederContainer");
  if (fv && fv.style.display !== "none" && fc && !document.getElementById("fdDate")) {
    renderFeeder();
  }
}, 500);
// جلب أسماء (مساعد فني) فقط من الجدول (appState.schedule) ومن السجل الدائم
function getAssistantTechNames() {
  const namesSet = new Set();

  if (typeof appState !== "undefined") {
    // 1. جلب المجدولين حالياً تحت مفتاح مساعد فني (asst) في جميع المكائن والورديات
    if (appState.schedule) {
      Object.keys(appState.schedule).forEach(key => {
        if (key.endsWith("_asst") && Array.isArray(appState.schedule[key])) {
          appState.schedule[key].forEach(emp => {
            if (emp && emp.name) namesSet.add(emp.name.trim());
          });
        }
      });
    }

    // 2. جلب المسجلين بمسمى (مساعد فني) في سجل الموظفين كخيار إضافي إذا لم يُجدولوا بعد
    if (Array.isArray(appState.staffPool)) {
      appState.staffPool.forEach(st => {
        if (st && st.role === "مساعد فني" && st.name) {
          namesSet.add(st.name.trim());
        }
      });
    }
  }

  return Array.from(namesSet);
}

// تحديث دالة رسم الصفوف لتحويل خانة (منظم الورق) إلى قائمة منسدلة لأسماء "مساعد فني" فقط
window.renderFeederRowsOnly = function () {
  const tbody = document.getElementById("feederReelsTbody");
  if (!tbody) return;

  const asstNames = getAssistantTechNames();

  tbody.innerHTML = feederReelsRows.map((row, idx) => {
    const optionsHtml = `<option value="">-- اختر مساعد فني --</option>` +
      asstNames.map(n => `<option value="${n}" ${row.bobiner === n ? "selected" : ""}>${n}</option>`).join("") +
      (row.bobiner && !asstNames.includes(row.bobiner) ? `<option value="${row.bobiner}" selected>${row.bobiner}</option>` : "");

    return `
      <tr>
        <td style="background:#e2e8f0; font-weight:bold; padding:3px; border:1px solid #475569; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #475569; padding:1px;">
          <select onchange="handleFeederCellInput(${idx}, 'bobiner', this.value)" style="margin:0; padding:4px; font-size:0.75rem; border:none; background:#fff; width:100%; font-weight:bold; color:#0f172a;">
            ${optionsHtml}
          </select>
        </td>
        <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.secCode}" oninput="handleFeederCellInput(${idx}, 'secCode', this.value)" placeholder="كود" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
        <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.reelNo}" oninput="handleFeederCellInput(${idx}, 'reelNo', this.value)" placeholder="رقم البكرة" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
        <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.wtReel}" oninput="handleFeederCellInput(${idx}, 'wtReel', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
        <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.wasteReel}" oninput="handleFeederCellInput(${idx}, 'wasteReel', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
        <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.usedWt}" oninput="handleFeederCellInput(${idx}, 'usedWt', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
        <td style="border:1px solid #475569; padding:1px;"><input type="number" value="${row.remainWt}" oninput="handleFeederCellInput(${idx}, 'remainWt', this.value)" placeholder="0" style="margin:0; padding:4px; font-size:0.75rem; border:none; text-align:center;" /></td>
        <td style="border:1px solid #475569; padding:1px;"><input type="text" value="${row.remarks}" oninput="handleFeederCellInput(${idx}, 'remarks', this.value)" placeholder="ملاحظة" style="margin:0; padding:4px; font-size:0.75rem; border:none;" /></td>
      </tr>`;
  }).join("");
};
