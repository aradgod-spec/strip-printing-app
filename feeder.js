// عدد الصفوف الافتراضي 18 صفاً مطابقاً للنموذج الورقي وقابل للزيادة بلا حد
let feederReelsRows = Array.from({ length: 18 }, () => ({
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

  // إضافة صف جديد تلقائياً بمجرد الكتابة في الصف الأخير (بعد 18 يضيف 19 تلقائياً)
  if (idx === feederReelsRows.length - 1 && String(val).trim() !== "") {
    addFeederRow(false);
  }
}

function getAssistantTechNames() {
  const namesSet = new Set();

  if (typeof appState !== "undefined") {
    if (appState.schedule) {
      Object.keys(appState.schedule).forEach(key => {
        if (key.endsWith("_asst") && Array.isArray(appState.schedule[key])) {
          appState.schedule[key].forEach(emp => {
            if (emp && emp.name) namesSet.add(emp.name.trim());
          });
        }
      });
    }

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

function renderFeederRowsOnly() {
  const tbody = document.getElementById("feederReelsTbody");
  if (!tbody) return;

  const asstNames = getAssistantTechNames();

  tbody.innerHTML = feederReelsRows.map((row, idx) => {
    const optionsHtml = '<option value="">-- اختر --</option>' +
      asstNames.map(n => '<option value="' + n + '" ' + (row.bobiner === n ? 'selected' : '') + '>' + n + '</option>').join("") +
      (row.bobiner && !asstNames.includes(row.bobiner) ? '<option value="' + row.bobiner + '" selected>' + row.bobiner + '</option>' : '');

    return '<tr>' +
      '<td class="row-no">' + (idx + 1) + '</td>' +
      '<td><select onchange="handleFeederCellInput(' + idx + ', \'bobiner\', this.value)" style="margin:0; padding:4px 2px; font-size:0.78rem; border:none; background:transparent; width:100%; font-weight:700; color:#0f172a; text-align:center;">' + optionsHtml + '</select></td>' +
      '<td><input type="text" value="' + row.secCode + '" oninput="handleFeederCellInput(' + idx + ', \'secCode\', this.value)" /></td>' +
      '<td><input type="text" value="' + row.reelNo + '" oninput="handleFeederCellInput(' + idx + ', \'reelNo\', this.value)" /></td>' +
      '<td><input type="number" step="any" value="' + row.wtReel + '" oninput="handleFeederCellInput(' + idx + ', \'wtReel\', this.value)" /></td>' +
      '<td><input type="number" step="any" value="' + row.wasteReel + '" oninput="handleFeederCellInput(' + idx + ', \'wasteReel\', this.value)" /></td>' +
      '<td><input type="number" step="any" value="' + row.usedWt + '" oninput="handleFeederCellInput(' + idx + ', \'usedWt\', this.value)" /></td>' +
      '<td><input type="number" step="any" value="' + row.remainWt + '" oninput="handleFeederCellInput(' + idx + ', \'remainWt\', this.value)" /></td>' +
      '<td><input type="text" value="' + row.remarks + '" oninput="handleFeederCellInput(' + idx + ', \'remarks\', this.value)" /></td>' +
    '</tr>';
  }).join("");
}

function setFeederPaperColor(bg, headBg) {
  const sheet = document.getElementById("feederPaperSheet");
  if (sheet) {
    sheet.style.setProperty("--paper-bg", bg);
    sheet.style.setProperty("--paper-head", headBg);
  }
  localStorage.setItem("feederPaperBg", bg);
  localStorage.setItem("feederPaperHead", headBg);
}

function applySavedFeederPaperColor() {
  const bg = localStorage.getItem("feederPaperBg");
  const headBg = localStorage.getItem("feederPaperHead");
  if (bg && headBg) {
    setFeederPaperColor(bg, headBg);
  }
}

function renderFeeder() {
  const box = document.getElementById("feederContainer");
  if (!box) return;

  const orders = (typeof appState !== "undefined" && Array.isArray(appState.feederOrders)) ? appState.feederOrders : [];

  box.innerHTML = [
    '<div class="feeder-paper-sheet" id="feederPaperSheet">',
      '<div class="feeder-top-bar">',
        '<div>الدائرة : الإنتاج</div>',
        '<div>الوحدة : الطباعة</div>',
        '<div>القسم : الطباعة الشريطية</div>',
        '<div>صفحة : 1 / 1</div>',
      '</div>',
      '<div class="feeder-title-box">',
        '<h3>بكرات الورق المستعملة في الملزمة</h3>',
        '<span>LIST OF USED REELS / SIG</span>',
      '</div>',
      '<div class="feeder-meta-grid">',
        '<div class="feeder-lbl">التاريخ <small>DATE</small></div>',
        '<div class="feeder-val"><input type="text" id="fdDate" value="' + new Date().toISOString().slice(0, 10) + '" /></div>',
        '<div class="feeder-lbl">كمية الملزمة <small>QUANTITY OF SIG</small></div>',
        '<div class="feeder-val"><input type="number" id="fdQtySig" oninput="calcFeederTotals()" /></div>',

        '<div class="feeder-lbl">الإصدار ورقم الطبعة <small>EDITION ISSUE</small></div>',
        '<div class="feeder-val"><input type="text" id="fdEdition" /></div>',
        '<div class="feeder-lbl">وزن الورق السليم <small>WEIGH OF SOUND PAPER</small></div>',
        '<div class="feeder-val"><input type="number" step="any" id="fdSoundWt" oninput="calcFeederTotals()" /></div>',

        '<div class="feeder-lbl">رقم الورق المستعمل <small>ITEM NUMBER</small></div>',
        '<div class="feeder-val"><input type="text" id="fdItemNo" /></div>',
        '<div class="feeder-lbl">وزن البكرات المستخدمة <small>USED REELS WEIGHT</small></div>',
        '<div class="feeder-val"><input type="number" step="any" id="fdUsedReelsWt" /></div>',

        '<div class="feeder-lbl">الآلة <small>MACHINE</small></div>',
        '<div class="feeder-val"><select id="fdMachine" style="margin:0; padding:4px; border:none; background:transparent; text-align:center; font-weight:800; color:#0f172a;"><option value="Rotoman">Rotoman</option><option value="Compacta 1">Compacta 1</option><option value="Compacta 2">Compacta 2</option></select></div>',
        '<div class="feeder-lbl">وزن الورق التالف <small>WEIGH OF WASTE PAPER</small></div>',
        '<div class="feeder-val"><input type="number" step="any" id="fdWastePaperWt" oninput="calcFeederTotals()" /></div>',

        '<div class="feeder-lbl">الوزن النوعي للورق بالجرام <small>GRAMAGE</small></div>',
        '<div class="feeder-val"><input type="text" id="fdGramage" value="36Gram" /></div>',
        '<div class="feeder-lbl">نسبة التلف <small>PERCENTAGE</small></div>',
        '<div class="feeder-val"><input type="text" id="fdWastePct" readonly style="color:#b91c1c; font-weight:900;" value="0%" /></div>',

        '<div class="feeder-lbl">عرض الورق (سم) <small>WIDTH OF PAPER</small></div>',
        '<div class="feeder-val"><input type="text" id="fdWidth" value="94 Cm" /></div>',
        '<div class="feeder-lbl">رقم الملزمة <small>SIG NO</small></div>',
        '<div class="feeder-val"><input type="text" id="fdSigNo" /></div>',

        '<div class="feeder-lbl">وزن الملزمة بالجرام <small>WEIGHT PER SIG (gm)</small></div>',
        '<div class="feeder-val"><input type="text" id="fdSigWtGm" value="21.32" /></div>',
        '<div class="feeder-lbl">اسم مسجل نسبة التلف <small>NAME OF WASTE</small></div>',
        '<div class="feeder-val"><input type="text" id="fdWasteRecorder" /></div>',
      '</div>',
      '<div class="feeder-table-scroll">',
        '<table class="feeder-table">',
          '<thead>',
            '<tr>',
              '<th rowspan="2" style="width:36px;">م<small>NO</small></th>',
              '<th rowspan="2" style="width:125px;">منظم الورق<small>NAME OF BOBINER</small></th>',
              '<th rowspan="2" style="width:70px;">رقم البكرة في القسم<small>SEC.CODE</small></th>',
              '<th rowspan="2" style="width:110px;">رقم البكرة من الشركة<small>REEL NO.</small></th>',
              '<th rowspan="2" style="width:75px;">وزن البكرة<small>WT. REEL</small></th>',
              '<th rowspan="2" style="width:75px;">تالف البكرة (كجم)<small>WASTE PER REEL</small></th>',
              '<th colspan="2" style="width:140px;">وزن البكرة عند نهاية الملزمة</th>',
              '<th rowspan="2" style="width:120px;">ملاحظات<small>REMARKS</small></th>',
            '</tr>',
            '<tr>',
              '<th>المستعمل<small>USED</small></th>',
              '<th>المتبقي<small>REMAIN</small></th>',
            '</tr>',
          '</thead>',
          '<tbody id="feederReelsTbody"></tbody>',
        '</table>',
      '</div>',
      '<div class="feeder-add-bar">',
        '<button type="button" class="feeder-add-btn" onclick="addFeederRow(false)">➕ إضافة صف جديد للجدول (بعد 18 عند زيادة الإنتاج)</button>',
      '</div>',
      '<div class="feeder-sign-grid">',
        '<div class="feeder-sign-box">رئيس القسم / Section head<input type="text" id="fdSecHead" value="سعود الحربي" /></div>',
        '<div class="feeder-sign-box">التوقيع / SIGNATURE<input type="text" readonly placeholder="...................." /></div>',
        '<div class="feeder-sign-box">مدير الطباعة / Printing Manager<input type="text" id="fdPrintMgr" value="طلال الحازمي" /></div>',
        '<div class="feeder-sign-box">التوقيع / SIGNATURE<input type="text" readonly placeholder="...................." /></div>',
      '</div>',
    '</div>',
    '<div class="feeder-theme-bar">',
      '<span>🎨 لون خلفية الورقة:</span>',
      '<button type="button" class="feeder-swatch-btn" onclick="setFeederPaperColor(\'#eef6fc\', \'#dcebf7\')"><span style="width:14px; height:14px; border-radius:50%; background:#eef6fc; border:1px solid #334155;"></span> أزرق فاتح</button>',
      '<button type="button" class="feeder-swatch-btn" onclick="setFeederPaperColor(\'#eefaf2\', \'#d7f3e1\')"><span style="width:14px; height:14px; border-radius:50%; background:#eefaf2; border:1px solid #334155;"></span> أخضر فاتح</button>',
      '<button type="button" class="feeder-swatch-btn" onclick="setFeederPaperColor(\'#ffffff\', \'#e2e8f0\')"><span style="width:14px; height:14px; border-radius:50%; background:#ffffff; border:1px solid #334155;"></span> أبيض</button>',
      '<label class="feeder-swatch-btn"><span>لون مخصص</span><input type="color" value="#eef6fc" onchange="setFeederPaperColor(this.value, this.value)" style="width:22px; height:18px; padding:0; margin:0; border:none; background:none; cursor:pointer;" /></label>',
    '</div>',

    '<div class="item-card" style="border-right:4px solid #15803d; margin-bottom:10px;">',
      '<strong style="display:block; margin-bottom:8px; color:#15803d;">📤 حدد الجهات التي تريد إرسال البطاقة إليها عند الحفظ:</strong>',
      '<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">',
        '<label style="display:flex; align-items:center; gap:6px; background:var(--bg); padding:8px; border-radius:8px; border:1px solid var(--border); cursor:pointer; font-weight:700;"><input type="checkbox" id="sendToProdDept" checked style="width:18px; height:18px; margin:0;" /><span>📊 دائرة الإنتاج</span></label>',
        '<label style="display:flex; align-items:center; gap:6px; background:var(--bg); padding:8px; border-radius:8px; border:1px solid var(--border); cursor:pointer; font-weight:700;"><input type="checkbox" id="sendToLeader" checked style="width:18px; height:18px; margin:0;" /><span>🎛️ قائد الآلة</span></label>',
        '<label style="display:flex; align-items:center; gap:6px; background:var(--bg); padding:8px; border-radius:8px; border:1px solid var(--border); cursor:pointer; font-weight:700;"><input type="checkbox" id="sendToAdmin" checked style="width:18px; height:18px; margin:0;" /><span>👑 المسؤول</span></label>',
        '<label style="display:flex; align-items:center; gap:6px; background:var(--bg); padding:8px; border-radius:8px; border:1px solid var(--border); cursor:pointer; font-weight:700;"><input type="checkbox" id="sendToReports" checked style="width:18px; height:18px; margin:0;" /><span>📝 التقارير</span></label>',
      '</div>',
    '</div>',

    '<button type="button" class="submit-btn" style="background:#15803d; font-size:0.9rem; padding:11px;" onclick="saveAndSendFeederCard()">💾 حفظ البطاقة وإرسالها للجهات المحددة</button>',
    '<button type="button" class="submit-btn" style="background:#1e3a8a; margin-top:6px;" onclick="printFeederCardA4()">🖨️ طباعة / حفظ البطاقة A4 كما هي بالضبط</button>',

    '<div class="item-card" style="border-right:4px solid #0284c7; margin-top:12px;">',
      '<strong style="color:#0284c7;">📥 الطلبات الواردة من قائد الآلة (' + orders.length + '):</strong>',
      (orders.map((o, idx) =>
        '<div class="item-card" style="border-right:4px solid ' + (o.done ? '#15803d' : '#d97706') + '; margin-top:6px;">' +
          '<div style="display:flex; justify-content:space-between;"><strong>' + o.machine + '</strong><small>' + (o.done ? 'تم التجهيز ✅' : 'قيد الانتظار ⏳') + '</small></div>' +
          '<div>الورق: <b>' + o.paper + '</b> | الكمية: <b>' + o.qty + '</b></div>' +
          (o.note ? '<div>ملاحظة: ' + o.note + '</div>' : '') +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;"><small style="color:var(--muted);">' + o.date + '</small>' + (!o.done ? '<button type="button" class="sm-btn" style="background:#15803d;" onclick="markFeederOrderDone(' + idx + ')">✅ تم التجهيز</button>' : '') + '</div>' +
        '</div>'
      ).join("") || '<div class="item-card" style="margin-top:6px;">لا توجد طلبات واردة حالياً.</div>'),
    '</div>'
  ].join("");

  applySavedFeederPaperColor();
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

  const toProdDept = document.getElementById("sendToProdDept")?.checked;
  const toLeader = document.getElementById("sendToLeader")?.checked;
  const toAdmin = document.getElementById("sendToAdmin")?.checked;
  const toReports = document.getElementById("sendToReports")?.checked;

  if (!toProdDept && !toLeader && !toAdmin && !toReports) {
    return alert("⚠️ يرجى تحديد جهة واحدة على الأقل لإرسال البطاقة إليها.");
  }

  const sentTargets = [];
  const activeReels = data.rows.filter(r => r.reelNo || r.bobiner).length;
  const cardRecord = {
    id: Date.now(),
    timestamp: new Date().toLocaleString("ar-SA"),
    lockedReadOnly: true,
    sentTo: { prodDept: !!toProdDept, leader: !!toLeader, admin: !!toAdmin, reports: !!toReports },
    cardData: data
  };

  if (!Array.isArray(appState.feederCards)) appState.feederCards = [];
  appState.feederCards.unshift(cardRecord);
  if (toAdmin) sentTargets.push("المسؤول");

  if (toReports) {
    if (!Array.isArray(appState.reports)) appState.reports = [];
    appState.reports.unshift({
      machine: "🎞️ بطاقة بكرات الورق (وحدة التغذية): " + data.machine + " - ملزمة " + (data.sigNo || "—"),
      date: data.date + " (" + new Date().toLocaleTimeString("ar-SA", { hour: '2-digit', minute: '2-digit' }) + ")",
      done: "الإصدار: " + (data.edition || "—") + " | كمية الملزمة: " + (data.qtySig || "0") + " | عدد البكرات: " + activeReels,
      dropped: "الورق السليم: " + (data.soundWt || "0") + " | التالف: " + (data.wastePaperWt || "0") + " (" + (data.wastePct || "0%") + ")",
      feederCardData: data
    });
    if (typeof renderReports === "function") renderReports();
    sentTargets.push("التقارير");
  }

  if (toLeader) {
    if (!Array.isArray(appState.leaderInbox)) appState.leaderInbox = [];
    appState.leaderInbox.unshift(cardRecord);
    if (typeof renderLeader === "function") renderLeader();
    sentTargets.push("قائد الآلة");
  }

  if (toProdDept) {
    if (!Array.isArray(appState.productionDeptCards)) appState.productionDeptCards = [];
    appState.productionDeptCards.unshift(cardRecord);
    if (typeof renderShiftReport === "function") renderShiftReport();
    sentTargets.push("دائرة الإنتاج");
  }

  if (typeof applyAllUI === "function") applyAllUI();
  if (typeof saveToCloud === "function") {
    await saveToCloud();
    alert("✅ تم حفظ البطاقة بنجاح وإرسالها إلى:\n• " + sentTargets.join("\n• "));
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
  fStyle.innerHTML = "@page { size: A4 portrait; margin: 4mm; } @media print { html, body { width: 202mm !important; height: 289mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; } body * { visibility: hidden !important; } #a4PrintSheet, #a4PrintSheet * { visibility: visible !important; } #a4PrintSheet { display: block !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 202mm !important; padding: 2mm !important; background: #fff !important; color: #000 !important; box-sizing: border-box !important; } #a4PrintSheet table { width: 100% !important; border-collapse: collapse !important; table-layout: fixed !important; } #a4PrintSheet th, #a4PrintSheet td { border: 1px solid #000 !important; padding: 2px 3px !important; font-size: 7.5pt !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }";

  let area = document.getElementById("a4PrintSheet");
  if (!area) {
    area = document.createElement("div");
    area.id = "a4PrintSheet";
    document.body.appendChild(area);
  }

  const totalPrintRows = Math.max(18, (d.rows && d.rows.length) ? d.rows.length : 18);
  const rowsPrintHtml = Array.from({ length: totalPrintRows }, (_, i) => {
    const r = (d.rows && d.rows[i]) ? d.rows[i] : {};
    return '<tr style="text-align:center; height:17px;">' +
      '<td style="background:#a6a6a6 !important; font-weight:bold;">' + (i + 1) + '</td>' +
      '<td>' + (r.bobiner || "") + '</td>' +
      '<td>' + (r.secCode || "") + '</td>' +
      '<td>' + (r.reelNo || "") + '</td>' +
      '<td>' + (r.wtReel || "") + '</td>' +
      '<td>' + (r.wasteReel || "") + '</td>' +
      '<td>' + (r.usedWt || "") + '</td>' +
      '<td>' + (r.remainWt || "") + '</td>' +
      '<td>' + (r.remarks || "") + '</td>' +
    '</tr>';
  }).join("");

  const pDiv = document.createElement("div");
  pDiv.style.cssText = "border:1.5px solid #000; padding:4px; font-family:Tahoma,sans-serif; direction:rtl; background:#fff; color:#000;";

  const pHead = document.createElement("div");
  pHead.style.cssText = "text-align:center; font-weight:bold; font-size:13pt; margin-bottom:3px;";
  pHead.textContent = "مجمع الملك فهد لطباعة المصحف الشريف";
  pDiv.appendChild(pHead);

  const tMeta = document.createElement("table");
  tMeta.style.cssText = "text-align:center; font-weight:bold; margin-bottom:2px; background:#d9d9d9 !important;";
  tMeta.innerHTML = '<tr><td style="width:25%;">الدائرة : الإنتاج</td><td style="width:25%;">الوحدة : الطباعة</td><td style="width:30%;">القسم : الطباعة الشريطية</td><td style="width:20%;">صفحة : 1 / 1</td></tr>';
  pDiv.appendChild(tMeta);

  const pTitle = document.createElement("div");
  pTitle.style.cssText = "background:#a6a6a6 !important; text-align:center; font-weight:bold; padding:3px; border:1px solid #000; border-bottom:none;";
  pTitle.innerHTML = 'بكرات الورق المستعملة في الملزمة<br><span style="font-size:8.5pt;">LIST OF USED REELS / SIG</span>';
  pDiv.appendChild(pTitle);

  const tInfo = document.createElement("table");
  tInfo.style.cssText = "text-align:center; margin-bottom:3px;";
  tInfo.innerHTML =
    '<tr><td style="width:22%; background:#a6a6a6 !important; font-weight:bold;">التاريخ<br>DATE</td><td style="width:28%; font-weight:bold;">' + (d.date || "") + '</td><td style="width:25%; background:#a6a6a6 !important; font-weight:bold;">كمية الملزمة<br>QUANTITY OF SIG</td><td style="width:25%; font-weight:bold;">' + (d.qtySig || "") + '</td></tr>' +
    '<tr><td style="background:#a6a6a6 !important; font-weight:bold;">الاصدار و رقم الطبعة<br>EDITION ISSUE</td><td style="font-weight:bold;">' + (d.edition || "") + '</td><td style="background:#a6a6a6 !important; font-weight:bold;">وزن الورق السليم<br>WEIGH OF SOUND PAPER</td><td style="font-weight:bold;">' + (d.soundWt || "") + '</td></tr>' +
    '<tr><td style="background:#a6a6a6 !important; font-weight:bold;">رقم الورق المستعمل<br>ITEM NUMBER</td><td style="font-weight:bold;">' + (d.itemNo || "") + '</td><td style="background:#a6a6a6 !important; font-weight:bold;">وزن البكرات المستخدمة<br>USED REELS WEIGHT</td><td style="font-weight:bold;">' + (d.usedReelsWt || "") + '</td></tr>' +
    '<tr><td style="background:#a6a6a6 !important; font-weight:bold;">الآلة<br>MACHINE</td><td style="font-weight:bold;">' + (d.machine || "") + '</td><td style="background:#a6a6a6 !important; font-weight:bold;">وزن الورق التالف<br>WEIGH OF WASTE PAPER</td><td style="font-weight:bold;">' + (d.wastePaperWt || "") + '</td></tr>' +
    '<tr><td style="background:#a6a6a6 !important; font-weight:bold;">الوزن النوعي للورق بالجرام<br>GRAMAGE</td><td style="font-weight:bold;">' + (d.gramage || "") + '</td><td style="background:#a6a6a6 !important; font-weight:bold;">نسبة التلف<br>PERCENTAGE</td><td style="font-weight:bold;">' + (d.wastePct || "") + '</td></tr>' +
    '<tr><td style="background:#a6a6a6 !important; font-weight:bold;">عرض الورق ( سم )<br>WIDTH OF PAPER</td><td style="font-weight:bold;">' + (d.width || "") + '</td><td style="background:#a6a6a6 !important; font-weight:bold;">رقم الملزمة<br>SIG NO</td><td style="font-weight:bold;">' + (d.sigNo || "") + '</td></tr>' +
    '<tr><td style="background:#a6a6a6 !important; font-weight:bold;">وزن الملزمة بالجرام<br>WEIGHT PER SIG (gm)</td><td style="font-weight:bold;">' + (d.sigWtGm || "") + '</td><td style="background:#a6a6a6 !important; font-weight:bold;">اسم مسجل نسبة التلف<br>NAME OF WASTE</td><td style="font-weight:bold;">' + (d.wasteRecorder || "") + '</td></tr>';
  pDiv.appendChild(tInfo);

  const tReels = document.createElement("table");
  tReels.style.cssText = "text-align:center; margin-bottom:3px;";
  tReels.innerHTML =
    '<thead>' +
      '<tr style="background:#a6a6a6 !important; font-weight:bold;">' +
        '<th rowspan="2" style="width:4%;">م<br>NO</th>' +
        '<th rowspan="2" style="width:15%;">منظم الورق<br>NAME OF BOBINER</th>' +
        '<th rowspan="2" style="width:8%;">رقم البكرة في القسم<br>SEC.CODE</th>' +
        '<th rowspan="2" style="width:16%;">رقم البكرة من الشركة<br>REEL NO.</th>' +
        '<th rowspan="2" style="width:9%;">وزن البكرة<br>WT. REEL</th>' +
        '<th rowspan="2" style="width:10%;">تالف البكرة ( كجم )<br>WASTE PER REEL</th>' +
        '<th colspan="2" style="width:18%;">وزن البكرة عند نهاية الملزمة</th>' +
        '<th rowspan="2" style="width:20%;">ملاحظات<br>REMARKS</th>' +
      '</tr>' +
      '<tr style="background:#a6a6a6 !important; font-weight:bold;"><th>المستعمل<br>USED</th><th>المتبقي<br>REMAIN</th></tr>' +
    '</thead>' +
    '<tbody>' + rowsPrintHtml + '</tbody>';
  pDiv.appendChild(tReels);

  const tSign = document.createElement("table");
  tSign.style.cssText = "text-align:center; font-weight:bold; background:#a6a6a6 !important;";
  tSign.innerHTML =
    '<tr><td style="width:14%;">رئيس القسم</td><td style="width:20%; background:#fff !important;">' + (d.secHead || "") + '</td><td style="width:16%;">Section head</td><td style="width:14%;">مدير الطباعة</td><td style="width:20%; background:#fff !important;">' + (d.printMgr || "") + '</td><td style="width:16%;">Printing Manager</td></tr>' +
    '<tr><td>التوقيع :</td><td style="background:#fff !important; height:18px;"></td><td>SIGNATURE</td><td>التوقيع :</td><td style="background:#fff !important; height:18px;"></td><td>SIGNATURE</td></tr>';
  pDiv.appendChild(tSign);

  area.innerHTML = "";
  area.appendChild(pDiv);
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
