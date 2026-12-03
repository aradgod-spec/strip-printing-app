let currentZoom = 1;

function changeZoom(step) {
  currentZoom = Math.min(1.6, Math.max(0.7, +(currentZoom + step).toFixed(2)));
  document.querySelector(".container").style.zoom = currentZoom;
}

function printSingleMachineA4() {
  const mIndex = currentMachine;
  const mName = machineNames[mIndex];
  const area = getPrintArea();

  const rowsHtml = roleHeaders.map(r => {
    const cells = [0, 1, 2].map(sIdx => {
      const key = `m${mIndex}_s${sIdx}_${r.key}`;
      const list = appState.schedule[key] || [];
      return `<td>${list.length ? list.map(e => `<b>${e.name}</b> <small>(${e.comp})</small>`).join("<br>") : "—"}</td>`;
    }).join("");
    return `<tr><td class="r-title">${r.title}<br><small>${r.en}</small></td>${cells}</tr>`;
  }).join("");

  area.innerHTML = `
    <div class="a4-head">
      <h2>قسم الطباعة الشريطية — جدول ${mName}</h2>
      <span>التاريخ: ${new Date().toLocaleDateString("ar-SA")}</span>
    </div>
    <table class="a4-table">
      <thead>
        <tr>
          <th style="width:22%;">المسمى الوظيفي</th>
          <th style="width:26%;">الصباح<br><small>${appState.shiftTimes[0]}</small></th>
          <th style="width:26%;">مساء<br><small>${appState.shiftTimes[1]}</small></th>
          <th style="width:26%;">الليل<br><small>${appState.shiftTimes[2]}</small></th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
  window.print();
}

function printActiveIconA4() {
  const activeView = document.querySelector(".sub-view.active");
  if (!activeView) return printSingleMachineA4();
  const title = activeView.querySelector(".back-bar strong")?.innerText || "تقرير قسم الطباعة";
  const area = getPrintArea();
  const clone = activeView.cloneNode(true);
  clone.querySelectorAll("button, input, textarea, select, .back-bar").forEach(el => el.remove());

  area.innerHTML = `
    <div class="a4-head">
      <h2>قسم الطباعة الشريطية — ${title}</h2>
      <span>التاريخ: ${new Date().toLocaleString("ar-SA")}</span>
    </div>
    <div class="a4-body">${clone.innerHTML}</div>
  `;
  window.print();
}

function quickForwardReport() {
  const activeView = document.querySelector(".sub-view.active");
  const sourceName = activeView?.querySelector(".back-bar strong")?.innerText || "قسم عام";
  const note = prompt(`إرسال تقرير من (${sourceName}) إلى التقارير اليومية والمسؤول:`);
  if (!note || !note.trim()) return;
  if (!appState.reports) appState.reports = [];
  appState.reports.unshift({
    machine: machineNames[currentMachine],
    done: `[من ${sourceName}]: ${note.trim()}`,
    dropped: "—",
    date: new Date().toLocaleString("ar-SA")
  });
  if (typeof applyAllUI === "function") applyAllUI();
  if (typeof saveToCloud === "function") saveToCloud();
  alert("تم إرسال التقرير وحفظه في السحابة بنجاح ✅");
}

function getPrintArea() {
  let area = document.getElementById("a4PrintSheet");
  if (!area) {
    area = document.createElement("div");
    area.id = "a4PrintSheet";
    document.body.appendChild(area);
  }
  return area;
}

const printStyle = document.createElement("style");
printStyle.innerHTML = `
  #a4PrintSheet { display: none; }
  @page { size: A4 landscape; margin: 8mm; }
  @media print {
    body * { visibility: hidden !important; }
    #a4PrintSheet, #a4PrintSheet * { visibility: visible !important; }
    #a4PrintSheet { display: block !important; position: fixed; inset: 0; width: 100%; background: #fff; color: #000; direction: rtl; padding: 8px; }
    .a4-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #15803d; padding-bottom: 6px; margin-bottom: 10px; }
    .a4-head h2 { font-size: 15pt; color: #1e3a8a; margin: 0; }
    .a4-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 9.5pt; }
    .a4-table th { background: #1e3a8a !important; color: #fff !important; border: 1px solid #000; padding: 6px; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .a4-table td { border: 1px solid #000; padding: 6px; text-align: center; vertical-align: middle; word-wrap: break-word; }
    .r-title { background: #dcfce7 !important; color: #15803d !important; font-weight: bold; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .a4-body .item-card { border: 1px solid #000; padding: 8px; margin-bottom: 6px; border-radius: 6px; }
  }
`;
document.head.appendChild(printStyle);

window.addEventListener("load", () => {
  const machineBox = document.querySelector(".machine-box");
  if (machineBox) {
    const btn = document.createElement("button");
    btn.className = "submit-btn";
    btn.style.cssText = "background:#0f172a; margin-top:8px; margin-bottom:0;";
    btn.innerText = "🖨️ طباعة / حفظ PDF جدول هذه الآلة (A4 أفقي)";
    btn.onclick = printSingleMachineA4;
    machineBox.appendChild(btn);
  }

  document.querySelectorAll(".sub-view").forEach(view => {
    if (view.id === "assignModal" || view.id === "settingsView") return;
    const bar = document.createElement("div");
    bar.style.cssText = "display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:12px; padding-top:10px; border-top:1px dashed var(--border);";
    bar.innerHTML = `
      <button class="submit-btn" style="background:#0f172a; margin:0; font-size:0.78rem;" onclick="printActiveIconA4()">🖨️ حفظ PDF (A4)</button>
      <button class="submit-btn" style="background:var(--green); margin:0; font-size:0.78rem;" onclick="quickForwardReport()">📤 إرسال تقرير</button>
    `;
    view.appendChild(bar);
  });
});

