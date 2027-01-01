// === حالة الورقتين مع الحفظ التلقائي للمسودة (Auto-Draft) ===
let activeFeederTab = "reels"; // "reels" = جميع الورديات | "shiftMat" = الوردية الواحدة

function createEmptyReelsDraft() {
  return {
    date: window.getLocalDateKey(),
    machineIdx: 2,
    shiftIdx: 0,
    qtySig: "", edition: "", soundWt: "", itemNo: "",
    usedReelsWt: "", machine: "Rotoman", wastePaperWt: "",
    gramage: "36Gram", wastePct: "0%", width: "94 Cm",
    sigNo: "", sigWtGm: "21.32", wasteRecorder: "",
    secHead: "سعود الحربي", printMgr: "طلال الحازمي",
    rows: Array.from({ length: 18 }, () => ({
      bobiner: "", secCode: "", reelNo: "", wtReel: "",
      wasteReel: "", usedWt: "", remainWt: "", remarks: ""
    }))
  };
}

function createEmptyShiftMatDraft() {
  return {
    id: null,
    date: window.getLocalDateKey(),
    machineIdx: 0,
    shiftIdx: 0,
    machines: { c1: false, c2: false, rotoman: false },
    shifts: { morning: false, evening: false, night: false },
    edition: "", sigNo: "", sigPages: "", sigWeight: "",
    wasteBeforePrint: "", firstReelWt: "", wrapperWt: "",
    reels: Array.from({ length: 14 }, () => ({
      secCode: "", reelNo: "", totalWt: "", usedWt: "", remainWt: "", wasteWt: ""
    })),
    wastePct: "", damagedSigs: "", soundSigs: "", printedPaperWt: "", totalReelsWt: "",
    retouch: [
      { label: "رتوش أولية", checked: false, from: "", to: "", worker: "", notes: "" },
      { label: "إعادة رتوش", checked: false, from: "", to: "", worker: "", notes: "" },
      { label: "رتوش بلاكات", checked: false, from: "", to: "", worker: "", notes: "" }
    ],
    badRolls: Array.from({ length: 4 }, () => ({ secCode: "", reelNo: "", reason: "", notes: "" })),
    inkWashFrom: "", inkWashTo: "", fountainFrom: "", fountainTo: "",
    matChanges: Array.from({ length: 4 }, () => ({ machine: "", worker: "", changeTime: "", counter: "", notes: "" })),
    asst1Name: "", asst1Comp: "", asst2Name: "", asst2Comp: "", machineLeader: ""
  };
}

let reelsDraft = loadSavedDraft("feederReelsDraft_v2", createEmptyReelsDraft);
let shiftMatDraft = loadSavedDraft("feederShiftMatDraft_v2", createEmptyShiftMatDraft);
let draftCloudTimer = null;

function loadSavedDraft(key, fallbackFn) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        parsed.date = window.getLocalDateKey();
        return parsed;
      }
    }
  } catch (e) {}
  return fallbackFn();
}

function persistDraftsNow() {
  try {
    localStorage.setItem("feederReelsDraft_v2", JSON.stringify(reelsDraft));
    localStorage.setItem("feederShiftMatDraft_v2", JSON.stringify(shiftMatDraft));
  } catch (e) {}

  if (typeof appState !== "undefined") {
    appState.feederDrafts = {
      reels: JSON.parse(JSON.stringify(reelsDraft)),
      shiftMat: JSON.parse(JSON.stringify(shiftMatDraft)),
      updatedAt: Date.now()
    };
    clearTimeout(draftCloudTimer);
    draftCloudTimer = setTimeout(() => {
      if (typeof saveToCloud === "function") saveToCloud();
    }, 1500);
  }
}

function syncDraftsFromCloudIfNewer() {
  if (typeof appState === "undefined" || !appState.feederDrafts) return;
  const localTs = +(localStorage.getItem("feederDraftsTs") || 0);
  const cloudTs = +(appState.feederDrafts.updatedAt || 0);
  if (cloudTs > localTs) {
    if (appState.feederDrafts.reels) {
      reelsDraft = appState.feederDrafts.reels;
      reelsDraft.date = window.getLocalDateKey();
      localStorage.setItem("feederReelsDraft_v2", JSON.stringify(reelsDraft));
    }
    if (appState.feederDrafts.shiftMat) {
      shiftMatDraft = appState.feederDrafts.shiftMat;
      shiftMatDraft.date = window.getLocalDateKey();
      localStorage.setItem("feederShiftMatDraft_v2", JSON.stringify(shiftMatDraft));
    }
    localStorage.setItem("feederDraftsTs", String(cloudTs));
  }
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
function setFeederPaperColor(bgColor, headColor) {
  const sheet = document.querySelector(".feeder-paper-sheet");
  if (sheet) {
    sheet.style.setProperty("--paper-bg", bgColor);
    sheet.style.setProperty("--paper-head", headColor);
  }
  try {
    localStorage.setItem("feederPaperColor", JSON.stringify({ bg: bgColor, head: headColor }));
  } catch (e) {}
}

function applySavedFeederPaperColor() {
  try {
    const saved = JSON.parse(localStorage.getItem("feederPaperColor") || "null");
    if (saved && saved.bg) setFeederPaperColor(saved.bg, saved.head || saved.bg);
  } catch (e) {}
}

function renderFeeder() {
  syncDraftsFromCloudIfNewer();
  const container = document.getElementById("feederContainer");
  if (!container) return;
  container.innerHTML = "";

  const orders = (typeof appState !== "undefined" && Array.isArray(appState.feederOrders))
    ? appState.feederOrders
    : new Array();

  // شريط التبديل بين الورقتين + زر مسح المسودة اليدوي
  const navBar = el("div", {
    style: "display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; align-items:center;"
  }, [
    el("button", {
      type: "button",
      className: "submit-btn",
      style: "flex:1; min-width:140px; margin:0; font-size:0.8rem; background:" + (activeFeederTab === "reels" ? "#1e3a8a" : "#475569") + ";",
      text: "📄 بكرات الملزمة (جميع الورديات)",
      onclick: () => { activeFeederTab = "reels"; renderFeeder(); }
    }),
    el("button", {
      type: "button",
      className: "submit-btn",
      style: "flex:1; min-width:140px; margin:0; font-size:0.8rem; background:" + (activeFeederTab === "shiftMat" ? "#15803d" : "#475569") + ";",
      text: "📋 المواد المستعملة (الوردية الواحدة)",
      onclick: () => { activeFeederTab = "shiftMat"; renderFeeder(); }
    }),
    el("button", {
      type: "button",
      className: "sm-btn",
      style: "background:#b91c1c; padding:8px 10px; font-size:0.76rem;",
      text: "🗑️ مسح / ورقة جديدة",
      onclick: () => {
        if (!confirm("هل تريد مسح الكتابات الحالية وبدء ورقة جديدة فارغة؟")) return;
        if (activeFeederTab === "reels") reelsDraft = createEmptyReelsDraft();
        else shiftMatDraft = createEmptyShiftMatDraft();
        persistDraftsNow();
        renderFeeder();
      }
    })
  ]);
  container.appendChild(navBar);

  const sharedDraft = activeFeederTab === "reels" ? reelsDraft : shiftMatDraft;
  const machineOptions = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftOptions = ["الصباح", "المساء", "الليل"];
  const feederSelectionBar = el("div", {
    className: "item-card",
    style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;border-right:4px solid #0284c7;"
  }, [
    el("label", { style: "font-weight:bold;", text: "الآلة:" }),
    el("label", { style: "font-weight:bold;", text: "الوردية:" })
  ]);
  const machineSelect = el("select", {
    id: "feederMachineSelect",
    onchange: function () {
      const idx = Number(this.value);
      reelsDraft.machineIdx = idx;
      reelsDraft.machine = ["Compacta 1", "Compacta 2", "Rotoman"][idx];
      shiftMatDraft.machineIdx = idx;
      shiftMatDraft.machines = { c1: idx === 0, c2: idx === 1, rotoman: idx === 2 };
      persistDraftsNow();
    }
  }, machineOptions.map((name, idx) => {
    const opt = el("option", { value: String(idx), text: name });
    if (Number(sharedDraft.machineIdx ?? 0) === idx) opt.selected = true;
    return opt;
  }));
  const shiftSelect = el("select", {
    id: "feederShiftSelect",
    onchange: function () {
      const idx = Number(this.value);
      reelsDraft.shiftIdx = idx;
      shiftMatDraft.shiftIdx = idx;
      shiftMatDraft.shifts = { morning: idx === 0, evening: idx === 1, night: idx === 2 };
      persistDraftsNow();
    }
  }, shiftOptions.map((name, idx) => {
    const opt = el("option", { value: String(idx), text: name });
    if (Number(sharedDraft.shiftIdx ?? 0) === idx) opt.selected = true;
    return opt;
  }));
  feederSelectionBar.children[0].appendChild(machineSelect);
  feederSelectionBar.children[1].appendChild(shiftSelect);
  container.appendChild(feederSelectionBar);

  if (activeFeederTab === "reels") {
    renderReelsSheetSection(container);
  } else {
    renderShiftMatSheetSection(container, false);
  }

  // مربعات اختيار جهات الإرسال
  function makeTargetCb(id, title) {
    const cb = el("input", { type: "checkbox", id: id, style: "width:18px; height:18px; margin:0;" });
    cb.checked = true;
    return el("label", {
      style: "display:flex; align-items:center; gap:6px; background:var(--bg); padding:8px; border-radius:8px; border:1px solid var(--border); cursor:pointer; font-weight:700;"
    }, [cb, el("span", { text: title })]);
  }

  container.appendChild(el("div", {
    className: "item-card",
    style: "border-right:4px solid #15803d; margin-bottom:10px;"
  }, [
    el("strong", {
      style: "display:block; margin-bottom:8px; color:#15803d;",
      text: "📤 حدد الجهات التي تريد إرسال البطاقة إليها عند الحفظ:"
    }),
    el("div", { style: "display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;" }, [
      makeTargetCb("sendToLeader", "🎛️ قائد الآلة"),
      makeTargetCb("sendToProdDept", "📊 دائرة الإنتاج"),
      makeTargetCb("sendToAdmin", "👑 المسؤول"),
      makeTargetCb("sendToReports", "📝 التقارير")
    ])
  ]));

  container.appendChild(el("button", {
    type: "button",
    className: "submit-btn",
    style: "background:#15803d; font-size:0.9rem; padding:11px;",
    text: "💾 حفظ البطاقة وإرسالها للجهات المحددة",
    onclick: () => saveAndSendActiveFeederSheet(false)
  }));

  if (activeFeederTab === "reels") {
    container.appendChild(el("button", {
      type: "button",
      className: "submit-btn",
      style: "background:#1e3a8a; margin-top:6px;",
      text: "🖨️ طباعة / حفظ البطاقة A4 كما هي بالضبط",
      onclick: () => printFeederCardA4()
    }));
  }

  // قسم الطلبات الواردة من قائد الآلة
  const ordersBox = el("div", {
    className: "item-card",
    style: "border-right:4px solid #0284c7; margin-top:12px;"
  }, [
    el("strong", {
      style: "color:#0284c7;",
      text: "📥 الطلبات الواردة من قائد الآلة (" + orders.length + "):"
    })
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
  container.appendChild(ordersBox);
}
function calcReelsSheetTotals() {
  let sumWt = 0, sumWaste = 0;
  reelsDraft.rows.forEach(r => {
    sumWt += (+r.wtReel || 0);
    sumWaste += (+r.wasteReel || 0);
  });
  if (sumWt > 0) {
    reelsDraft.usedReelsWt = String(sumWt);
    const uEl = document.getElementById("fdUsedReelsWt");
    if (uEl) uEl.value = sumWt;
  }
  if (sumWaste > 0) {
    reelsDraft.wastePaperWt = String(sumWaste);
    const wEl = document.getElementById("fdWastePaperWt");
    if (wEl) wEl.value = sumWaste;
  }
  const sWt = +reelsDraft.soundWt || 0;
  const wWt = +reelsDraft.wastePaperWt || 0;
  const tot = sWt + wWt;
  reelsDraft.wastePct = tot > 0 ? ((wWt / tot) * 100).toFixed(2) + "%" : "0%";
  const pEl = document.getElementById("fdWastePct");
  if (pEl) pEl.value = reelsDraft.wastePct;
}

function renderReelsSheetSection(parent) {
  const d = reelsDraft;
  const asstNames = getAssistantTechNames();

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

  function mkInp(type, id, val, onChg, readOnly) {
    const inp = el("input", { type: type, value: val || "" });
    if (id) inp.id = id;
    if (type === "number") inp.step = "any";
    if (readOnly) inp.readOnly = true;
    inp.oninput = () => { onChg(inp.value); persistDraftsNow(); };
    return inp;
  }

  const mSel = el("select", {
    id: "fdMachine",
    style: "margin:0; padding:4px; border:none; background:transparent; text-align:center; font-weight:800; color:#0f172a;",
    onchange: function () { d.machine = this.value; persistDraftsNow(); }
  }, ["Rotoman", "Compacta 1", "Compacta 2"].map(m => {
    const o = el("option", { value: m, text: m });
    if (d.machine === m) o.selected = true;
    return o;
  }));

  const metaGrid = el("div", { className: "feeder-meta-grid" });
  const metaItems = [
    ["التاريخ", "DATE", mkInp("date", "fdDate", d.date, v => d.date = v), "كمية الملزمة", "QUANTITY OF SIG", mkInp("number", "fdQtySig", d.qtySig, v => { d.qtySig = v; calcReelsSheetTotals(); })],
    ["الإصدار ورقم الطبعة", "EDITION ISSUE", mkInp("text", "fdEdition", d.edition, v => d.edition = v), "وزن الورق السليم", "WEIGH OF SOUND PAPER", mkInp("number", "fdSoundWt", d.soundWt, v => { d.soundWt = v; calcReelsSheetTotals(); })],
    ["رقم الورق المستعمل", "ITEM NUMBER", mkInp("text", "fdItemNo", d.itemNo, v => d.itemNo = v), "وزن البكرات المستخدمة", "USED REELS WEIGHT", mkInp("number", "fdUsedReelsWt", d.usedReelsWt, v => d.usedReelsWt = v)],
    ["الآلة", "MACHINE", mSel, "وزن الورق التالف", "WEIGH OF WASTE PAPER", mkInp("number", "fdWastePaperWt", d.wastePaperWt, v => { d.wastePaperWt = v; calcReelsSheetTotals(); })],
    ["الوزن النوعي للورق بالجرام", "GRAMAGE", mkInp("text", "fdGramage", d.gramage, v => d.gramage = v), "نسبة التلف", "PERCENTAGE", mkInp("text", "fdWastePct", d.wastePct, () => {}, true)],
    ["عرض الورق (سم)", "WIDTH OF PAPER", mkInp("text", "fdWidth", d.width, v => d.width = v), "رقم الملزمة", "SIG NO", mkInp("text", "fdSigNo", d.sigNo, v => d.sigNo = v)],
    ["وزن الملزمة بالجرام", "WEIGHT PER SIG (gm)", mkInp("text", "fdSigWtGm", d.sigWtGm, v => d.sigWtGm = v), "اسم مسجل نسبة التلف", "NAME OF WASTE", mkInp("text", "fdWasteRecorder", d.wasteRecorder, v => d.wasteRecorder = v)]
  ];
  metaItems.forEach(r => {
    metaGrid.appendChild(el("div", { className: "feeder-lbl" }, [r.at(0) + " ", el("small", { text: r.at(1) })]));
    metaGrid.appendChild(el("div", { className: "feeder-val" }, [r.at(2)]));
    metaGrid.appendChild(el("div", { className: "feeder-lbl" }, [r.at(3) + " ", el("small", { text: r.at(4) })]));
    metaGrid.appendChild(el("div", { className: "feeder-val" }, [r.at(5)]));
  });
  sheet.appendChild(metaGrid);

  const tbody = el("tbody", { id: "feederReelsTbody" });
  function paintReelsRows() {
    tbody.innerHTML = "";
    d.rows.forEach((row, idx) => {
      const sel = el("select", {
        style: "margin:0; padding:4px 2px; font-size:0.78rem; border:none; background:transparent; width:100%; font-weight:700; color:#0f172a; text-align:center;",
        onchange: function () { row.bobiner = this.value; persistDraftsNow(); }
      }, [el("option", { value: "", text: "-- اختر --" })].concat(asstNames.map(n => {
        const op = el("option", { value: n, text: n });
        if (row.bobiner === n) op.selected = true;
        return op;
      })));

      const tr = el("tr", null, [
        el("td", { className: "row-no", text: String(idx + 1) }),
        el("td", null, [sel])
      ]);
      [["secCode", "text"], ["reelNo", "text"], ["wtReel", "number"], ["wasteReel", "number"], ["usedWt", "number"], ["remainWt", "number"], ["remarks", "text"]].forEach(f => {
        const inp = el("input", { type: f.at(1), value: row[f.at(0)] || "" });
        if (f.at(1) === "number") inp.step = "any";
        inp.oninput = () => {
          row[f.at(0)] = inp.value;
          if (f.at(0) === "wtReel" || f.at(0) === "wasteReel") calcReelsSheetTotals();
          persistDraftsNow();
          if (idx === d.rows.length - 1 && inp.value.trim() !== "") {
            d.rows.push({ bobiner: "", secCode: "", reelNo: "", wtReel: "", wasteReel: "", usedWt: "", remainWt: "", remarks: "" });
            paintReelsRows();
          }
        };
        tr.appendChild(el("td", null, [inp]));
      });
      tbody.appendChild(tr);
    });
  }
  paintReelsRows();

  const tbl = el("table", { className: "feeder-table" }, [
    el("thead", null, [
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
    ]),
    tbody
  ]);
  sheet.appendChild(el("div", { className: "feeder-table-scroll" }, [tbl]));

  sheet.appendChild(el("div", { className: "feeder-add-bar" }, [
    el("button", {
      type: "button",
      className: "feeder-add-btn",
      text: "➕ إضافة صف جديد للجدول (بعد 18)",
      onclick: () => {
        d.rows.push({ bobiner: "", secCode: "", reelNo: "", wtReel: "", wasteReel: "", usedWt: "", remainWt: "", remarks: "" });
        persistDraftsNow();
        paintReelsRows();
      }
    })
  ]));

  sheet.appendChild(el("div", { className: "feeder-sign-grid" }, [
    el("div", { className: "feeder-sign-box" }, ["رئيس القسم / Section head", mkInp("text", "fdSecHead", d.secHead, v => d.secHead = v)]),
    el("div", { className: "feeder-sign-box" }, ["التوقيع / SIGNATURE", el("input", { type: "text", readonly: "true", placeholder: "...................." })]),
    el("div", { className: "feeder-sign-box" }, ["مدير الطباعة / Printing Manager", mkInp("text", "fdPrintMgr", d.printMgr, v => d.printMgr = v)]),
    el("div", { className: "feeder-sign-box" }, ["التوقيع / SIGNATURE", el("input", { type: "text", readonly: "true", placeholder: "...................." })])
  ]));

  parent.appendChild(sheet);

  const cPick = el("input", { type: "color", value: "#eef6fc", style: "width:22px; height:18px; border:none; background:none; cursor:pointer;", onchange: function () { setFeederPaperColor(this.value, this.value); } });
  parent.appendChild(el("div", { className: "feeder-theme-bar" }, [
    el("span", { text: "🎨 لون خلفية الورقة:" }),
    el("button", { type: "button", className: "feeder-swatch-btn", text: "أزرق فاتح", onclick: () => setFeederPaperColor("#eef6fc", "#dcebf7") }),
    el("button", { type: "button", className: "feeder-swatch-btn", text: "أخضر فاتح", onclick: () => setFeederPaperColor("#eefaf2", "#d7f3e1") }),
    el("button", { type: "button", className: "feeder-swatch-btn", text: "أبيض", onclick: () => setFeederPaperColor("#ffffff", "#e2e8f0") }),
    el("label", { className: "feeder-swatch-btn" }, [el("span", { text: "مخصص" }), cPick])
  ]));
  applySavedFeederPaperColor();
}
function recalcShiftMatWeights() {
  let grandUsed = 0, grandTotal = 0;
  shiftMatDraft.reels.forEach((r, idx) => {
    const tot = parseFloat(r.totalWt);
    const used = parseFloat(r.usedWt);
    if (!isNaN(tot) && !isNaN(used)) {
      const rem = Math.max(0, +(tot - used).toFixed(2));
      r.remainWt = String(rem);
      const remEl = document.getElementById("sm_rem_" + idx);
      if (remEl) remEl.value = rem;
    }
    if (!isNaN(tot)) grandTotal += tot;
    if (!isNaN(used)) grandUsed += used;
  });
  const finalSum = grandUsed > 0 ? grandUsed : grandTotal;
  shiftMatDraft.totalReelsWt = finalSum > 0 ? String(+finalSum.toFixed(2)) : "";
  const totEl = document.getElementById("sm_totalReelsWt");
  if (totEl) totEl.value = shiftMatDraft.totalReelsWt;
  persistDraftsNow();
}

function renderShiftMatSheetSection(parent, isLeaderEditMode) {
  const st = shiftMatDraft;
  const asstNames = getAssistantTechNames();

  function mkSmInp(type, val, onChg) {
    const inp = el("input", { type: type, value: val || "" });
    if (type === "number") inp.step = "any";
    inp.oninput = () => { onChg(inp.value); persistDraftsNow(); };
    return inp;
  }

  function mkSmCb(lbl, chk, onChg) {
    const cb = el("input", { type: "checkbox" });
    cb.checked = !!chk;
    cb.onchange = () => { onChg(cb.checked); persistDraftsNow(); };
    return el("label", { className: "sm-check-row" }, [el("span", { text: lbl }), cb]);
  }

  const sheet = el("div", { className: "shift-mat-sheet" }, [
    el("div", { className: "feeder-top-bar", style: "background:var(--sm-sub);" }, [
      el("div", { text: "دائرة : الإنتاج" }),
      el("div", { text: "وحدة : الطباعة" }),
      el("div", { text: "القسم : الطباعة الشريطية" }),
      el("div", { text: "مجمع الملك فهد لطباعة المصحف الشريف" })
    ]),
    el("div", { className: "sm-banner", text: "المواد المستعملة في الوردية" })
  ]);

  const topTbl = el("table", { className: "sm-tbl" }, [
    el("tr", null, [
      el("th", { style: "width:7%;", text: "الآلة" }),
      el("td", { style: "text-align:right; padding:3px;" }, [
        mkSmCb("Compacta (1)", st.machines.c1, v => st.machines.c1 = v),
        mkSmCb("Compacta (2)", st.machines.c2, v => st.machines.c2 = v),
        mkSmCb("Rotoman", st.machines.rotoman, v => st.machines.rotoman = v)
      ]),
      el("th", { style: "width:8%;", text: "الوردية" }),
      el("td", { style: "text-align:right; padding:3px;" }, [
        mkSmCb("صباح", st.shifts.morning, v => st.shifts.morning = v),
        mkSmCb("مساء", st.shifts.evening, v => st.shifts.evening = v),
        mkSmCb("ليل", st.shifts.night, v => st.shifts.night = v)
      ]),
      el("th", { style: "width:14%;", text: "الطبعة" }),
      el("th", { style: "width:9%;", text: "ورقها" }),
      el("th", { style: "width:10%;", text: "رقم الملزمة" }),
      el("th", { style: "width:10%;", text: "وزن الملزمة" }),
      el("th", { style: "width:16%;", text: "تاريخ اليوم" })
    ]),
    el("tr", null, [
      el("td", { colspan: "4", style: "background:var(--sm-sub);", text: "بيانات التشغيل والوردية" }),
      el("td", null, [mkSmInp("text", st.edition, v => st.edition = v)]),
      el("td", null, [mkSmInp("text", st.sigPages, v => st.sigPages = v)]),
      el("td", null, [mkSmInp("text", st.sigNo, v => st.sigNo = v)]),
      el("td", null, [mkSmInp("number", st.sigWeight, v => st.sigWeight = v)]),
      el("td", null, [mkSmInp("date", st.date || window.getLocalDateKey(), v => st.date = v)])
    ])
  ]);
  sheet.appendChild(el("div", { className: "sm-scroll" }, [topTbl]));

  sheet.appendChild(el("div", { className: "sm-scroll" }, [
    el("table", { className: "sm-tbl" }, [
      el("tr", null, [
        el("th", { text: "مجموع التالف قبل الطبع" }),
        el("td", null, [mkSmInp("number", st.wasteBeforePrint, v => st.wasteBeforePrint = v)]),
        el("th", { text: "وزن تلف نهاية البكرة" }),
        el("td", null, [mkSmInp("number", st.firstReelWt, v => st.firstReelWt = v)]),
        el("th", { text: "وزن غلاف البكرات" }),
        el("td", null, [mkSmInp("number", st.wrapperWt, v => st.wrapperWt = v)])
      ])
    ])
  ]));

  const rBody = el("tbody");
  st.reels.forEach((r, idx) => {
    const remInp = el("input", {
      type: "number", step: "any", id: "sm_rem_" + idx, value: r.remainWt || "",
      style: "background:rgba(255,255,255,0.55); color:#15803d; font-weight:900;",
      oninput: function () { r.remainWt = this.value; persistDraftsNow(); }
    });
    rBody.appendChild(el("tr", null, [
      el("td", { style: "background:var(--sm-sub);", text: String(idx + 1) }),
      el("td", null, [mkSmInp("text", r.secCode, v => r.secCode = v)]),
      el("td", null, [mkSmInp("text", r.reelNo, v => r.reelNo = v)]),
      el("td", null, [mkSmInp("number", r.totalWt, v => { r.totalWt = v; recalcShiftMatWeights(); })]),
      el("td", null, [mkSmInp("number", r.usedWt, v => { r.usedWt = v; recalcShiftMatWeights(); })]),
      el("td", null, [remInp]),
      el("td", null, [mkSmInp("number", r.wasteWt, v => r.wasteWt = v)])
    ]));
  });

  sheet.appendChild(el("div", { className: "sm-scroll" }, [
    el("table", { className: "sm-tbl" }, [
      el("thead", null, [
        el("tr", null, [
          el("th", { rowspan: "2", style: "width:5%;", text: "م" }),
          el("th", { rowspan: "2", style: "width:14%;", text: "رقم البكرة بالقسم" }),
          el("th", { rowspan: "2", style: "width:21%;", text: "رقم البكرة" }),
          el("th", { colspan: "3", style: "width:42%;", text: "وزن البكرة (كجم) — يحسب غير المستعمل تلقائياً" }),
          el("th", { rowspan: "2", style: "width:18%;", text: "تالف البكرة" })
        ]),
        el("tr", null, [
          el("th", { className: "sub-th", text: "وزن البكرة" }),
          el("th", { className: "sub-th", text: "مستعمل" }),
          el("th", { className: "sub-th", text: "غير مستعمل (تلقائي)" })
        ])
      ]),
      rBody
    ])
  ]));

  const totInp = el("input", {
    type: "number", step: "any", id: "sm_totalReelsWt", value: st.totalReelsWt || "",
    style: "font-weight:900; color:#15803d; background:rgba(255,255,255,0.6);",
    oninput: function () { st.totalReelsWt = this.value; persistDraftsNow(); }
  });
  sheet.appendChild(el("div", { className: "sm-scroll" }, [
    el("table", { className: "sm-tbl" }, [
      el("tr", null, [
        el("th", { text: "نسبة التلف" }),
        el("th", { text: "عدد الملازم المتلفة" }),
        el("th", { text: "عدد الملازم السليمة" }),
        el("th", { text: "أوزان الورق المطبوع" }),
        el("th", { text: "مجموع أوزان البكرات (تلقائي)" })
      ]),
      el("tr", null, [
        el("td", null, [mkSmInp("text", st.wastePct, v => st.wastePct = v)]),
        el("td", null, [mkSmInp("number", st.damagedSigs, v => st.damagedSigs = v)]),
        el("td", null, [mkSmInp("number", st.soundSigs, v => st.soundSigs = v)]),
        el("td", null, [mkSmInp("number", st.printedPaperWt, v => st.printedPaperWt = v)]),
        el("td", null, [totInp])
      ])
    ])
  ]));

  sheet.appendChild(el("div", { className: "sm-sec-title", text: "أعمال الرتوش" }));
  const retTbl = el("table", { className: "sm-tbl" }, [
    el("tr", null, [
      el("th", { style: "width:22%;", text: "نوع الرتوش" }),
      el("th", { style: "width:14%;", text: "من" }),
      el("th", { style: "width:14%;", text: "إلى" }),
      el("th", { style: "width:25%;", text: "منفذ العمل" }),
      el("th", { style: "width:25%;", text: "ملاحظات" })
    ])
  ]);
  st.retouch.forEach(rt => {
    retTbl.appendChild(el("tr", null, [
      el("td", null, [mkSmCb(rt.label, rt.checked, v => rt.checked = v)]),
      el("td", null, [mkSmInp("text", rt.from, v => rt.from = v)]),
      el("td", null, [mkSmInp("text", rt.to, v => rt.to = v)]),
      el("td", null, [mkSmInp("text", rt.worker, v => rt.worker = v)]),
      el("td", null, [mkSmInp("text", rt.notes, v => rt.notes = v)])
    ]));
  });
  sheet.appendChild(el("div", { className: "sm-scroll" }, [retTbl]));

  sheet.appendChild(el("div", { className: "sm-sec-title", text: "رولات الورق الغير صالحة للعمل" }));
  const badTbl = el("table", { className: "sm-tbl" }, [
    el("tr", null, [
      el("th", { style: "width:20%;", text: "رقم البكرة في القسم" }),
      el("th", { style: "width:20%;", text: "رقم البكرة" }),
      el("th", { style: "width:35%;", text: "السبب" }),
      el("th", { style: "width:25%;", text: "الملاحظات" })
    ])
  ]);
  st.badRolls.forEach(br => {
    badTbl.appendChild(el("tr", null, [
      el("td", null, [mkSmInp("text", br.secCode, v => br.secCode = v)]),
      el("td", null, [mkSmInp("text", br.reelNo, v => br.reelNo = v)]),
      el("td", null, [mkSmInp("text", br.reason, v => br.reason = v)]),
      el("td", null, [mkSmInp("text", br.notes, v => br.notes = v)])
    ]));
  });
  sheet.appendChild(el("div", { className: "sm-scroll" }, [badTbl]));

  sheet.appendChild(el("div", { className: "sm-sec-title", text: "تغيير مواد على الآلة" }));
  sheet.appendChild(el("div", { className: "sm-scroll" }, [
    el("table", { className: "sm-tbl" }, [
      el("tr", null, [
        el("th", { text: "غسيل أحواض الحبر وتنظيفها" }),
        el("th", { style: "width:8%;", text: "من" }),
        el("td", null, [mkSmInp("text", st.inkWashFrom, v => st.inkWashFrom = v)]),
        el("th", { style: "width:8%;", text: "إلى" }),
        el("td", null, [mkSmInp("text", st.inkWashTo, v => st.inkWashTo = v)]),
        el("th", { text: "تعبئة وتفريغ المحاليل الطباعية" }),
        el("th", { style: "width:8%;", text: "من" }),
        el("td", null, [mkSmInp("text", st.fountainFrom, v => st.fountainFrom = v)]),
        el("th", { style: "width:8%;", text: "إلى" }),
        el("td", null, [mkSmInp("text", st.fountainTo, v => st.fountainTo = v)])
      ])
    ])
  ]));
  const chgTbl = el("table", { className: "sm-tbl" }, [
    el("tr", null, [
      el("th", { style: "width:18%;", text: "المكنة" }),
      el("th", { style: "width:24%;", text: "القائم بالعمل" }),
      el("th", { style: "width:16%;", text: "وقت التغيير" }),
      el("th", { style: "width:16%;", text: "العداد" }),
      el("th", { style: "width:26%;", text: "ملاحظات" })
    ])
  ]);
  st.matChanges.forEach(mc => {
    chgTbl.appendChild(el("tr", null, [
      el("td", null, [mkSmInp("text", mc.machine, v => mc.machine = v)]),
      el("td", null, [mkSmInp("text", mc.worker, v => mc.worker = v)]),
      el("td", null, [mkSmInp("text", mc.changeTime, v => mc.changeTime = v)]),
      el("td", null, [mkSmInp("text", mc.counter, v => mc.counter = v)]),
      el("td", null, [mkSmInp("text", mc.notes, v => mc.notes = v)])
    ]));
  });
  sheet.appendChild(el("div", { className: "sm-scroll" }, [chgTbl]));

  function mkAsstSel(cur, onChg) {
    const sel = el("select", { onchange: function () { onChg(this.value); persistDraftsNow(); } }, [
      el("option", { value: "", text: "-- اختر مساعد فني --" })
    ].concat(asstNames.map(n => {
      const o = el("option", { value: n, text: n });
      if (cur === n) o.selected = true;
      return o;
    })));
    return sel;
  }

  sheet.appendChild(el("div", { className: "sm-scroll" }, [
    el("table", { className: "sm-tbl" }, [
      el("tr", null, [
        el("th", { style: "width:16%;", text: "الاسم / مساعد فني :" }),
        el("td", { style: "width:24%;" }, [mkAsstSel(st.asst1Name, v => st.asst1Name = v)]),
        el("th", { style: "width:14%;", text: "رقم الكمبيوتر" }),
        el("td", { style: "width:14%;" }, [mkSmInp("text", st.asst1Comp, v => st.asst1Comp = v)]),
        el("th", { rowspan: "2", style: "width:12%;", text: "قائد الآلة" }),
        el("td", { rowspan: "2", style: "width:20%;" }, [mkSmInp("text", st.machineLeader, v => st.machineLeader = v)])
      ]),
      el("tr", null, [
        el("th", { text: "الاسم / مساعد فني :" }),
        el("td", null, [mkAsstSel(st.asst2Name, v => st.asst2Name = v)]),
        el("th", { text: "رقم الكمبيوتر" }),
        el("td", null, [mkSmInp("text", st.asst2Comp, v => st.asst2Comp = v)])
      ])
    ])
  ]));
  parent.appendChild(sheet);

  if (isLeaderEditMode) {
    parent.appendChild(el("button", {
      type: "button",
      className: "submit-btn",
      style: "background:#15803d; font-size:0.92rem; padding:11px; margin-top:8px;",
      text: "💾 حفظ تعديلات قائد الآلة على الورقة في السحابة",
      onclick: () => saveAndSendActiveFeederSheet(true)
    }));
  }
}
async function saveAndSendActiveFeederSheet(isLeaderEditMode) {
  if (typeof appState === "undefined") return alert("قاعدة البيانات غير جاهزة");
  const toLeader = isLeaderEditMode ? true : document.getElementById("sendToLeader")?.checked;
  const toProdDept = isLeaderEditMode ? false : document.getElementById("sendToProdDept")?.checked;
  const toAdmin = isLeaderEditMode ? true : document.getElementById("sendToAdmin")?.checked;
  const toReports = isLeaderEditMode ? true : document.getElementById("sendToReports")?.checked;

  if (!toLeader && !toProdDept && !toAdmin && !toReports) {
    return alert("⚠️ يرجى تحديد جهة واحدة على الأقل لإرسال البطاقة إليها.");
  }

  const isReels = activeFeederTab === "reels";
  const payload = JSON.parse(JSON.stringify(isReels ? reelsDraft : shiftMatDraft));
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(String(payload.date || ""))
    ? String(payload.date)
    : window.getLocalDateKey();
  payload.date = dateKey;
  const machineNamesAr = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftNamesAr = ["الصباح", "المساء", "الليل"];
  const mIdx = Number(document.getElementById("feederMachineSelect")?.value ?? payload.machineIdx ?? 0);
  const sIdx = Number(document.getElementById("feederShiftSelect")?.value ?? payload.shiftIdx ?? 0);
  payload.machineIdx = mIdx;
  payload.shiftIdx = sIdx;
  const mName = machineNamesAr[mIdx] || "غير محدد";
  const sName = shiftNamesAr[sIdx] || "غير محدد";
  if (isReels) payload.machine = ["Compacta 1", "Compacta 2", "Rotoman"][mIdx];
  else {
    payload.machines = { c1: mIdx === 0, c2: mIdx === 1, rotoman: mIdx === 2 };
    payload.shifts = { morning: sIdx === 0, evening: sIdx === 1, night: sIdx === 2 };
  }

  const record = {
    id: payload.id || Date.now(),
    type: isReels ? "reels_all_shifts" : "shift_materials_sheet",
    title: isReels ? "بكرات الورق المستعملة في الملزمة" : "المواد المستعملة في الوردية",
    machine: mName,
    machineIdx: mIdx,
    shiftIdx: sIdx,
    shift: sName,
    date: payload.date || window.getLocalDateKey(),
    timestamp: new Date().toLocaleString("ar-SA"),
    editableByLeader: !isReels,
    cardData: isReels ? payload : null,
    shiftMatData: !isReels ? payload : null
  };

  if (!Array.isArray(appState.feederCards)) appState.feederCards = [];
  if (!Array.isArray(appState.leaderInbox)) appState.leaderInbox = [];
  if (!Array.isArray(appState.productionDeptCards)) appState.productionDeptCards = [];
  if (!Array.isArray(appState.productionDeptInbox)) appState.productionDeptInbox = [];
  if (!Array.isArray(appState.reports)) appState.reports = [];

  const sentNames = [];
  if (toLeader) {
    const exIdx = appState.leaderInbox.findIndex(x => x.id === record.id);
    if (exIdx !== -1) appState.leaderInbox[exIdx] = { ...appState.leaderInbox[exIdx], ...record };
    else appState.leaderInbox.unshift(record);
    sentNames.push("قائد الآلة");
  }
  if (toProdDept) {
    appState.productionDeptInbox.unshift({
      ...record,
      readOnly: true,
      summary: isReels
        ? `الإصدار: ${payload.edition || "—"} | الكمية: ${payload.qtySig || "0"}\nالسليم: ${payload.soundWt || "0"} | التالف: ${payload.wastePaperWt || "0"}`
        : `الإصدار: ${payload.edition || "—"} | الملزمة: ${payload.sigNo || "—"}\nالملازم السليمة: ${payload.soundSigs || "0"} | المتلفة: ${payload.damagedSigs || "0"}\nالتفاصيل: ${payload.edition || "—"}`
    });
    sentNames.push("دائرة الإنتاج");
  }
  if (toAdmin) {
    appState.feederCards.unshift(record);
    sentNames.push("المسؤول");
  }
  if (toReports) {
    appState.reports.unshift({
      machine: (isReels ? "🎞️ بكرات الملزمة: " : "📋 المواد المستعملة في الوردية: ") + mName + " - ملزمة " + (payload.sigNo || "—"),
      date: record.date + " (" + new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }) + ")",
      done: isReels ? ("الإصدار: " + (payload.edition || "—") + " | الكمية: " + (payload.qtySig || "0")) : ("الطبعة: " + (payload.edition || "—") + " | مجموع البكرات: " + (payload.totalReelsWt || "0") + " كجم"),
      dropped: isReels ? ("السليم: " + (payload.soundWt || "0") + " | التالف: " + (payload.wastePaperWt || "0")) : ("الملازم السليمة: " + (payload.soundSigs || "0") + " | المتلفة: " + (payload.damagedSigs || "0")),
      feederCardData: isReels ? payload : null,
      shiftMatData: !isReels ? payload : null
    });
    sentNames.push("التقارير");
  }

  if (typeof renderLeader === "function") renderLeader();
  if (typeof renderShiftReport === "function") renderShiftReport();
  if (typeof renderReports === "function") renderReports();
  if (typeof applyAllUI === "function") applyAllUI();

  if (typeof saveToCloud === "function") {
    const saved = await saveToCloud();
    showProductionSendResult(saved, isLeaderEditMode
      ? "✅ تم حفظ تعديلات قائد الآلة بنجاح!"
      : "✅ تم حفظ البطاقة وإرسالها إلى:\n• " + sentNames.join("\n• "));
  }
}

function openShiftMatForLeaderEdit(recordId, containerId) {
  if (!appState || !Array.isArray(appState.leaderInbox)) return;
  const rec = appState.leaderInbox.find(x => x.id === recordId);
  if (!rec || !rec.shiftMatData) return alert("لم يتم العثور على بيانات الورقة");
  shiftMatDraft = JSON.parse(JSON.stringify(rec.shiftMatData));
  shiftMatDraft.id = rec.id;
  const target = document.getElementById(containerId || "leaderContainer");
  if (!target) return;
  target.innerHTML = "";
  renderShiftMatSheetSection(target, true);
}

function printFeederCardA4() {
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
  if (fv && fv.style.display !== "none" && fc && fc.children.length === 0) {
    renderFeeder();
  }
}, 500);

  
