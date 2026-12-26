let feederReelsRows = Array.from({ length: 18 }, () => ({
  bobiner: "", secCode: "", reelNo: "", wtReel: "",
  wasteReel: "", usedWt: "", remainWt: "", remarks: ""
}));

function addFeederRow(silent) {
  feederReelsRows.push({
    bobiner: "", secCode: "", reelNo: "", wtReel: "",
    wasteReel: "", usedWt: "", remainWt: "", remarks: ""
  });
  if (!silent) renderFeederRowsOnly();
}

function handleFeederCellInput(idx, field, val) {
  if (!feederReelsRows.at(idx)) return;
  feederReelsRows.at(idx)[field] = val;
  if (field === "wtReel" || field === "wasteReel") calcFeederTotals();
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
        if (st && st.role === "مساعد فني" && st.name) namesSet.add(st.name.trim());
      });
    }
  }
  return Array.from(namesSet);
}

function renderFeederRowsOnly() {
  const tbody = document.getElementById("feederReelsTbody");
  if (!tbody) return;
  tbody.innerHTML = "";
  const asstNames = getAssistantTechNames();

  feederReelsRows.forEach((row, idx) => {
    const tr = document.createElement("tr");

    const tdNo = document.createElement("td");
    tdNo.className = "row-no";
    tdNo.textContent = idx + 1;
    tr.appendChild(tdNo);

    const tdBob = document.createElement("td");
    const sel = document.createElement("select");
    sel.style.cssText = "margin:0; padding:4px 2px; font-size:0.78rem; border:none; background:transparent; width:100%; font-weight:700; color:#0f172a; text-align:center;";
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = "-- اختر --";
    sel.appendChild(defOpt);
    asstNames.forEach(n => {
      const opt = document.createElement("option");
      opt.value = n;
      opt.textContent = n;
      if (row.bobiner === n) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => handleFeederCellInput(idx, "bobiner", sel.value);
    tdBob.appendChild(sel);
    tr.appendChild(tdBob);

    const fields = [
      { k: "secCode", t: "text" },
      { k: "reelNo", t: "text" },
      { k: "wtReel", t: "number" },
      { k: "wasteReel", t: "number" },
      { k: "usedWt", t: "number" },
      { k: "remainWt", t: "number" },
      { k: "remarks", t: "text" }
    ];

    fields.forEach(f => {
      const td = document.createElement("td");
      const inp = document.createElement("input");
      inp.type = f.t;
      if (f.t === "number") inp.step = "any";
      inp.value = row[f.k] || "";
      inp.oninput = () => handleFeederCellInput(idx, f.k, inp.value);
      td.appendChild(inp);
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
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
  if (bg && headBg) setFeederPaperColor(bg, headBg);
}

function calcFeederTotals() {
  let sumReelWt = 0, sumWasteReel = 0;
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
  const pctEl = document.getElementById("fdWastePct");
  if (pctEl) pctEl.value = totalPaper > 0 ? ((wasteWt / totalPaper) * 100).toFixed(2) + "%" : "0%";
}

function el(tag, props, children) {
  const node = document.createElement(tag);
  if (props) {
    Object.keys(props).forEach(k => {
      if (k === "style") node.style.cssText = props[k];
      else if (k === "className") node.className = props[k];
      else if (k === "text") node.textContent = props[k];
      else if (k.startsWith("on") && typeof props[k] === "function") node[k] = props[k];
      else node.setAttribute(k, props[k]);
    });
  }
  if (Array.isArray(children)) {
    children.forEach(c => {
      if (typeof c === "string") node.appendChild(document.createTextNode(c));
      else if (c) node.appendChild(c);
    });
  }
  return node;
}

function renderFeeder() {
  const box = document.getElementById("feederContainer");
  if (!box) return;
  box.innerHTML = "";

  const orders = (typeof appState !== "undefined" && Array.isArray(appState.feederOrders)) ? appState.feederOrders : new Array();

  const sheet = el("div", { className: "feeder-paper-sheet", id: "feederPaperSheet" }, [
    el("div", { className: "feeder-top-bar" }, [
      el("div", { text: "الدائرة : الإنتاج" }),
      el("div", { text: "الوحدة : الطباعة" }),
      el("div", { text: "القسم : الطباعة الشريطية" }),
      el("div", { text: "صفحة : 1 / 1" })
    ]),
    el("div", { className: "feeder-title-box" }, [
      el("h3", { text: "بكرات الورق المستعملة في الملزمة" }),
      el("span", { text: "LIST OF USED REELS / SIG" })
    ])
  ]);

  const metaGrid = el("div", { className: "feeder-meta-grid" });
  const machineSel = el("select", {
    id: "fdMachine",
    style: "margin:0; padding:4px; border:none; background:transparent; text-align:center; font-weight:800; color:#0f172a;"
  }, [
    el("option", { value: "Rotoman", text: "Rotoman" }),
    el("option", { value: "Compacta 1", text: "Compacta 1" }),
    el("option", { value: "Compacta 2", text: "Compacta 2" })
  ]);

  const metaRows = [
    ["التاريخ", "DATE", el("input", { type: "text", id: "fdDate", value: new Date().toISOString().slice(0, 10) }), "كمية الملزمة", "QUANTITY OF SIG", el("input", { type: "number", id: "fdQtySig", oninput: calcFeederTotals })],
    ["الإصدار ورقم الطبعة", "EDITION ISSUE", el("input", { type: "text", id: "fdEdition" }), "وزن الورق السليم", "WEIGH OF SOUND PAPER", el("input", { type: "number", step: "any", id: "fdSoundWt", oninput: calcFeederTotals })],
    ["رقم الورق المستعمل", "ITEM NUMBER", el("input", { type: "text", id: "fdItemNo" }), "وزن البكرات المستخدمة", "USED REELS WEIGHT", el("input", { type: "number", step: "any", id: "fdUsedReelsWt" })],
    ["الآلة", "MACHINE", machineSel, "وزن الورق التالف", "WEIGH OF WASTE PAPER", el("input", { type: "number", step: "any", id: "fdWastePaperWt", oninput: calcFeederTotals })],
    ["الوزن النوعي للورق بالجرام", "GRAMAGE", el("input", { type: "text", id: "fdGramage", value: "36Gram" }), "نسبة التلف", "PERCENTAGE", el("input", { type: "text", id: "fdWastePct", readonly: "true", value: "0%", style: "color:#b91c1c; font-weight:900;" })],
    ["عرض الورق (سم)", "WIDTH OF PAPER", el("input", { type: "text", id: "fdWidth", value: "94 Cm" }), "رقم الملزمة", "SIG NO", el("input", { type: "text", id: "fdSigNo" })],
    ["وزن الملزمة بالجرام", "WEIGHT PER SIG (gm)", el("input", { type: "text", id: "fdSigWtGm", value: "21.32" }), "اسم مسجل نسبة التلف", "NAME OF WASTE", el("input", { type: "text", id: "fdWasteRecorder" })]
  ];

  metaRows.forEach(r => {
    metaGrid.appendChild(el("div", { className: "feeder-lbl" }, [r.at(0) + " ", el("small", { text: r.at(1) })]));
    metaGrid.appendChild(el("div", { className: "feeder-val" }, [r.at(2)]));
    metaGrid.appendChild(el("div", { className: "feeder-lbl" }, [r.at(3) + " ", el("small", { text: r.at(4) })]));
    metaGrid.appendChild(el("div", { className: "feeder-val" }, [r.at(5)]));
  });
  sheet.appendChild(metaGrid);

  const thead = el("thead", null, [
    el("tr", null, [
      el("th", { rowspan: "2", style: "width:36px;" }, ["م", el("small", { text: "NO" })]),
      el("th", { rowspan: "2", style: "width:125px;" }, ["منظم الورق", el("small", { text: "NAME OF BOBINER" })]),
      el("th", { rowspan: "2", style: "width:70px;" }, ["رقم البكرة في القسم", el("small", { text: "SEC.CODE" })]),
      el("th", { rowspan: "2", style: "width:110px;" }, ["رقم البكرة من الشركة", el("small", { text: "REEL NO." })]),
      el("th", { rowspan: "2", style: "width:75px;" }, ["وزن البكرة", el("small", { text: "WT. REEL" })]),
      el("th", { rowspan: "2", style: "width:75px;" }, ["تالف البكرة (كجم)", el("small", { text: "WASTE PER REEL" })]),
      el("th", { colspan: "2", style: "width:140px;", text: "وزن البكرة عند نهاية الملزمة" }),
      el("th", { rowspan: "2", style: "width:120px;" }, ["ملاحظات", el("small", { text: "REMARKS" })])
    ]),
    el("tr", null, [
      el("th", null, ["المستعمل", el("small", { text: "USED" })]),
      el("th", null, ["المتبقي", el("small", { text: "REMAIN" })])
    ])
  ]);

  const table = el("table", { className: "feeder-table" }, [thead, el("tbody", { id: "feederReelsTbody" })]);
  sheet.appendChild(el("div", { className: "feeder-table-scroll" }, [table]));

  sheet.appendChild(el("div", { className: "feeder-add-bar" }, [
    el("button", {
      type: "button",
      className: "feeder-add-btn",
      text: "➕ إضافة صف جديد للجدول (بعد 18 عند زيادة الإنتاج)",
      onclick: () => addFeederRow(false)
    })
  ]));
  sheet.appendChild(el("div", { className: "feeder-sign-grid" }, [
    el("div", { className: "feeder-sign-box" }, ["رئيس القسم / Section head", el("input", { type: "text", id: "fdSecHead", value: "سعود الحربي" })]),
    el("div", { className: "feeder-sign-box" }, ["التوقيع / SIGNATURE", el("input", { type: "text", readonly: "true", placeholder: "...................." })]),
    el("div", { className: "feeder-sign-box" }, ["مدير الطباعة / Printing Manager", el("input", { type: "text", id: "fdPrintMgr", value: "طلال الحازمي" })]),
    el("div", { className: "feeder-sign-box" }, ["التوقيع / SIGNATURE", el("input", { type: "text", readonly: "true", placeholder: "...................." })])
  ]));

  box.appendChild(sheet);
  const customColorInput = el("input", {
    type: "color",
    value: "#eef6fc",
    style: "width:22px; height:18px; padding:0; margin:0; border:none; background:none; cursor:pointer;",
    onchange: function () { setFeederPaperColor(this.value, this.value); }
  });

  const themeBar = el("div", { className: "feeder-theme-bar" }, [
    el("span", { text: "🎨 لون خلفية الورقة:" }),
    el("button", { type: "button", className: "feeder-swatch-btn", onclick: () => setFeederPaperColor("#eef6fc", "#dcebf7") }, [
      el("span", { style: "width:14px; height:14px; border-radius:50%; background:#eef6fc; border:1px solid #334155;" }), " أزرق فاتح"
    ]),
    el("button", { type: "button", className: "feeder-swatch-btn", onclick: () => setFeederPaperColor("#eefaf2", "#d7f3e1") }, [
      el("span", { style: "width:14px; height:14px; border-radius:50%; background:#eefaf2; border:1px solid #334155;" }), " أخضر فاتح"
    ]),
    el("button", { type: "button", className: "feeder-swatch-btn", onclick: () => setFeederPaperColor("#ffffff", "#e2e8f0") }, [
      el("span", { style: "width:14px; height:14px; border-radius:50%; background:#ffffff; border:1px solid #334155;" }), " أبيض"
    ]),
    el("label", { className: "feeder-swatch-btn" }, [el("span", { text: "لون مخصص" }), customColorInput])
  ]);
  box.appendChild(themeBar);

  function makeTargetCheckbox(id, labelText) {
    const cb = el("input", { type: "checkbox", id: id, checked: "true", style: "width:18px; height:18px; margin:0;" });
    cb.checked = true;
    return el("label", {
      style: "display:flex; align-items:center; gap:6px; background:var(--bg); padding:8px; border-radius:8px; border:1px solid var(--border); cursor:pointer; font-weight:700;"
    }, [cb, el("span", { text: labelText })]);
  }

  const targetsCard = el("div", { className: "item-card", style: "border-right:4px solid #15803d; margin-bottom:10px;" }, [
    el("strong", { style: "display:block; margin-bottom:8px; color:#15803d;", text: "📤 حدد الجهات التي تريد إرسال البطاقة إليها عند الحفظ:" }),
    el("div", { style: "display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;" }, [
      makeTargetCheckbox("sendToProdDept", "📊 دائرة الإنتاج"),
      makeTargetCheckbox("sendToLeader", "🎛️ قائد الآلة"),
      makeTargetCheckbox("sendToAdmin", "👑 المسؤول"),
      makeTargetCheckbox("sendToReports", "📝 التقارير")
    ])
  ]);
  box.appendChild(targetsCard);

  box.appendChild(el("button", {
    type: "button",
    className: "submit-btn",
    style: "background:#15803d; font-size:0.9rem; padding:11px;",
    text: "💾 حفظ البطاقة وإرسالها للجهات المحددة",
    onclick: saveAndSendFeederCard
  }));

  box.appendChild(el("button", {
    type: "button",
    className: "submit-btn",
    style: "background:#1e3a8a; margin-top:6px;",
    text: "🖨️ طباعة / حفظ البطاقة A4 كما هي بالضبط",
    onclick: () => printFeederCardA4()
  }));

  const ordersBox = el("div", { className: "item-card", style: "border-right:4px solid #0284c7; margin-top:12px;" }, [
    el("strong", { style: "color:#0284c7;", text: "📥 الطلبات الواردة من قائد الآلة (" + orders.length + "):" })
  ]);

  if (orders.length === 0) {
    ordersBox.appendChild(el("div", { className: "item-card", style: "margin-top:6px;", text: "لا توجد طلبات واردة حالياً." }));
  } else {
    orders.forEach((o, idx) => {
      const card = el("div", {
        className: "item-card",
        style: "border-right:4px solid " + (o.done ? "#15803d" : "#d97706") + "; margin-top:6px;"
      }, [
        el("div", { style: "display:flex; justify-content:space-between;" }, [
          el("strong", { text: o.machine || "" }),
          el("small", { text: o.done ? "تم التجهيز ✅" : "قيد الانتظار ⏳" })
        ]),
        el("div", { text: "الورق: " + (o.paper || "") + " | الكمية: " + (o.qty || "") })
      ]);
      if (o.note) card.appendChild(el("div", { text: "ملاحظة: " + o.note }));
      const foot = el("div", { style: "display:flex; justify-content:space-between; align-items:center; margin-top:4px;" }, [
        el("small", { style: "color:var(--muted);", text: o.date || "" })
      ]);
      if (!o.done) {
        foot.appendChild(el("button", {
          type: "button",
          className: "sm-btn",
          style: "background:#15803d;",
          text: "✅ تم التجهيز",
          onclick: () => markFeederOrderDone(idx)
        }));
      }
      card.appendChild(foot);
      ordersBox.appendChild(card);
    });
  }
  box.appendChild(ordersBox);

  applySavedFeederPaperColor();
  renderFeederRowsOnly();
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

  const sentTargets = new Array();
  const activeReels = data.rows.filter(r => r.reelNo || r.bobiner).length;
  const cardRecord = {
    id: Date.now(),
    timestamp: new Date().toLocaleString("ar-SA"),
    lockedReadOnly: true,
    sentTo: { prodDept: !!toProdDept, leader: !!toLeader, admin: !!toAdmin, reports: !!toReports },
    cardData: data
  };

  if (!Array.isArray(appState.feederCards)) appState.feederCards = new Array();
  appState.feederCards.unshift(cardRecord);
  if (toAdmin) sentTargets.push("المسؤول");

  if (toReports) {
    if (!Array.isArray(appState.reports)) appState.reports = new Array();
    appState.reports.unshift({
      machine: "🎞️ بطاقة بكرات الورق (وحدة التغذية): " + data.machine + " - ملزمة " + (data.sigNo || "—"),
      date: data.date + " (" + new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }) + ")",
      done: "الإصدار: " + (data.edition || "—") + " | كمية الملزمة: " + (data.qtySig || "0") + " | عدد البكرات: " + activeReels,
      dropped: "الورق السليم: " + (data.soundWt || "0") + " | التالف: " + (data.wastePaperWt || "0") + " (" + (data.wastePct || "0%") + ")",
      feederCardData: data
    });
    if (typeof renderReports === "function") renderReports();
    sentTargets.push("التقارير");
  }

  if (toLeader) {
    if (!Array.isArray(appState.leaderInbox)) appState.leaderInbox = new Array();
    appState.leaderInbox.unshift(cardRecord);
    if (typeof renderLeader === "function") renderLeader();
    sentTargets.push("قائد الآلة");
  }

  if (toProdDept) {
    if (!Array.isArray(appState.productionDeptCards)) appState.productionDeptCards = new Array();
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
  fStyle.textContent = "@page { size: A4 portrait; margin: 4mm; } @media print { html, body { width: 202mm !important; height: 289mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; } body * { visibility: hidden !important; } #a4PrintSheet, #a4PrintSheet * { visibility: visible !important; } #a4PrintSheet { display: block !important; position: fixed !important; top: 0 !important; left: 0 !important; width: 202mm !important; padding: 2mm !important; background: #fff !important; color: #000 !important; box-sizing: border-box !important; } #a4PrintSheet table { width: 100% !important; border-collapse: collapse !important; table-layout: fixed !important; } #a4PrintSheet th, #a4PrintSheet td { border: 1px solid #000 !important; padding: 2px 3px !important; font-size: 7.5pt !important; color: #000 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }";

  let area = document.getElementById("a4PrintSheet");
  if (!area) {
    area = document.createElement("div");
    area.id = "a4PrintSheet";
    document.body.appendChild(area);
  }
  area.innerHTML = "";

  const totalPrintRows = Math.max(18, (d.rows && d.rows.length) ? d.rows.length : 18);
  const pDiv = el("div", { style: "border:1.5px solid #000; padding:4px; font-family:Tahoma,sans-serif; direction:rtl; background:#fff; color:#000;" }, [
    el("div", { style: "text-align:center; font-weight:bold; font-size:13pt; margin-bottom:3px;", text: "مجمع الملك فهد لطباعة المصحف الشريف" })
  ]);

  const tMeta = el("table", { style: "text-align:center; font-weight:bold; margin-bottom:2px; background:#d9d9d9 !important;" }, [
    el("tr", null, [
      el("td", { style: "width:25%;", text: "الدائرة : الإنتاج" }),
      el("td", { style: "width:25%;", text: "الوحدة : الطباعة" }),
      el("td", { style: "width:30%;", text: "القسم : الطباعة الشريطية" }),
      el("td", { style: "width:20%;", text: "صفحة : 1 / 1" })
    ])
  ]);
  pDiv.appendChild(tMeta);

  pDiv.appendChild(el("div", { style: "background:#a6a6a6 !important; text-align:center; font-weight:bold; padding:3px; border:1px solid #000; border-bottom:none;" }, [
    "بكرات الورق المستعملة في الملزمة", el("br"), el("span", { style: "font-size:8.5pt;", text: "LIST OF USED REELS / SIG" })
  ]));

  const tInfo = el("table", { style: "text-align:center; margin-bottom:3px;" });
  const infoData = [
    ["التاريخ\nDATE", d.date, "كمية الملزمة\nQUANTITY OF SIG", d.qtySig],
    ["الاصدار و رقم الطبعة\nEDITION ISSUE", d.edition, "وزن الورق السليم\nWEIGH OF SOUND PAPER", d.soundWt],
    ["رقم الورق المستعمل\nITEM NUMBER", d.itemNo, "وزن البكرات المستخدمة\nUSED REELS WEIGHT", d.usedReelsWt],
    ["الآلة\nMACHINE", d.machine, "وزن الورق التالف\nWEIGH OF WASTE PAPER", d.wastePaperWt],
    ["الوزن النوعي للورق بالجرام\nGRAMAGE", d.gramage, "نسبة التلف\nPERCENTAGE", d.wastePct],
    ["عرض الورق ( سم )\nWIDTH OF PAPER", d.width, "رقم الملزمة\nSIG NO", d.sigNo],
    ["وزن الملزمة بالجرام\nWEIGHT PER SIG (gm)", d.sigWtGm, "اسم مسجل نسبة التلف\nNAME OF WASTE", d.wasteRecorder]
  ];
  infoData.forEach((row, idx) => {
    const c0 = row.at(0), c1 = row.at(1), c2 = row.at(2), c3 = row.at(3);
    const tr = el("tr", null, [
      el("td", { style: (idx === 0 ? "width:22%; " : "") + "background:#a6a6a6 !important; font-weight:bold; white-space:pre-line;", text: c0 }),
      el("td", { style: (idx === 0 ? "width:28%; " : "") + "font-weight:bold;", text: c1 || "" }),
      el("td", { style: (idx === 0 ? "width:25%; " : "") + "background:#a6a6a6 !important; font-weight:bold; white-space:pre-line;", text: c2 }),
      el("td", { style: (idx === 0 ? "width:25%; " : "") + "font-weight:bold;", text: c3 || "" })
    ]);
    tInfo.appendChild(tr);
  });
  pDiv.appendChild(tInfo);

  const tReelsBody = el("tbody");
  for (let i = 0; i < totalPrintRows; i++) {
    const r = (d.rows && d.rows.at(i)) ? d.rows.at(i) : {};
    tReelsBody.appendChild(el("tr", { style: "text-align:center; height:17px;" }, [
      el("td", { style: "background:#a6a6a6 !important; font-weight:bold;", text: String(i + 1) }),
      el("td", { text: r.bobiner || "" }),
      el("td", { text: r.secCode || "" }),
      el("td", { text: r.reelNo || "" }),
      el("td", { text: r.wtReel || "" }),
      el("td", { text: r.wasteReel || "" }),
      el("td", { text: r.usedWt || "" }),
      el("td", { text: r.remainWt || "" }),
      el("td", { text: r.remarks || "" })
    ]));
  }

  const tReels = el("table", { style: "text-align:center; margin-bottom:3px;" }, [
    el("thead", null, [
      el("tr", { style: "background:#a6a6a6 !important; font-weight:bold; white-space:pre-line;" }, [
        el("th", { rowspan: "2", style: "width:4%;", text: "م\nNO" }),
        el("th", { rowspan: "2", style: "width:15%;", text: "منظم الورق\nNAME OF BOBINER" }),
        el("th", { rowspan: "2", style: "width:8%;", text: "رقم البكرة في القسم\nSEC.CODE" }),
        el("th", { rowspan: "2", style: "width:16%;", text: "رقم البكرة من الشركة\nREEL NO." }),
        el("th", { rowspan: "2", style: "width:9%;", text: "وزن البكرة\nWT. REEL" }),
        el("th", { rowspan: "2", style: "width:10%;", text: "تالف البكرة ( كجم )\nWASTE PER REEL" }),
        el("th", { colspan: "2", style: "width:18%;", text: "وزن البكرة عند نهاية الملزمة" }),
        el("th", { rowspan: "2", style: "width:20%;", text: "ملاحظات\nREMARKS" })
      ]),
      el("tr", { style: "background:#a6a6a6 !important; font-weight:bold; white-space:pre-line;" }, [
        el("th", { text: "المستعمل\nUSED" }),
        el("th", { text: "المتبقي\nREMAIN" })
      ])
    ]),
    tReelsBody
  ]);
  pDiv.appendChild(tReels);

  const tSign = el("table", { style: "text-align:center; font-weight:bold; background:#a6a6a6 !important;" }, [
    el("tr", null, [
      el("td", { style: "width:14%;", text: "رئيس القسم" }),
      el("td", { style: "width:20%; background:#fff !important;", text: d.secHead || "" }),
      el("td", { style: "width:16%;", text: "Section head" }),
      el("td", { style: "width:14%;", text: "مدير الطباعة" }),
      el("td", { style: "width:20%; background:#fff !important;", text: d.printMgr || "" }),
      el("td", { style: "width:16%;", text: "Printing Manager" })
    ]),
    el("tr", null, [
      el("td", { text: "التوقيع :" }),
      el("td", { style: "background:#fff !important; height:18px;" }),
      el("td", { text: "SIGNATURE" }),
      el("td", { text: "التوقيع :" }),
      el("td", { style: "background:#fff !important; height:18px;" }),
      el("td", { text: "SIGNATURE" })
    ])
  ]);
  pDiv.appendChild(tSign);

  area.appendChild(pDiv);
  window.print();
}

function markFeederOrderDone(idx) {
  if (appState && appState.feederOrders && appState.feederOrders.at(idx)) {
    appState.feederOrders.at(idx).done = true;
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
