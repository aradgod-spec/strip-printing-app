let leaderAttendance = {};
let leaderWorkHours = {};

function renderLeader() {
  const lc = document.getElementById("leaderContainer");
  if (!lc) return;
  lc.innerHTML = `
    <div style="background:#fff; padding:12px; border-radius:10px; box-shadow:0 2px 6px rgba(0,0,0,0.08); color:#0f172a;">
      <h3 style="margin:0 0 10px; color:#1e3a8a; border-bottom:2px solid #e2e8f0; padding-bottom:6px;">🖨️ لوحة قائد الآلة - تحضير الطاقم والإنتاج</h3>
      <div style="display:flex; gap:8px; margin-bottom:10px;">
        <div style="flex:1;">
          <label style="font-size:0.8rem; font-weight:bold;">الآلة:</label>
          <select id="ldMachine" onchange="loadLeaderCrew()" style="width:100%; padding:6px; border-radius:6px; border:1px solid #cbd5e1;">
            <option value="0">آلة كومباكتا 1</option>
            <option value="1">آلة كومباكتا 2</option>
            <option value="2">آلة الروتمان</option>
          </select>
        </div>
        <div style="flex:1;">
          <label style="font-size:0.8rem; font-weight:bold;">الوردية:</label>
          <select id="ldShift" onchange="loadLeaderCrew()" style="width:100%; padding:6px; border-radius:6px; border:1px solid #cbd5e1;">
            <option value="0">الصباح (A.M)</option>
            <option value="1">المساء (P.M)</option>
            <option value="2">الليل (NIGHT)</option>
          </select>
        </div>
      </div>

      <div style="font-weight:bold; font-size:0.85rem; margin-bottom:5px; color:#1e40af;">👥 طاقم الوردية وساعات الدوام:</div>
      <div id="ldCrewList" style="margin-bottom:12px;"></div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
        <div>
          <label style="font-size:0.78rem; font-weight:bold;">العداد عند البداية:</label>
          <input type="number" id="ldStart" oninput="calcLeaderStats()" placeholder="0" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px;">
        </div>
        <div>
          <label style="font-size:0.78rem; font-weight:bold;">العداد عند النهاية:</label>
          <input type="number" id="ldEnd" oninput="calcLeaderStats()" placeholder="0" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px;">
        </div>
        <div>
          <label style="font-size:0.78rem; font-weight:bold;">الملازم التالفة:</label>
          <input type="number" id="ldWaste" oninput="calcLeaderStats()" placeholder="0" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px;">
        </div>
        <div>
          <label style="font-size:0.78rem; font-weight:bold;">بيانات الملزمة/الإصدار:</label>
          <input type="text" id="ldSigInfo" placeholder="مثال: ملزمة 12 - مصحف" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px;">
        </div>
      </div>

      <div style="display:flex; justify-content:space-around; background:#f1f5f9; padding:8px; border-radius:6px; margin-bottom:10px; font-size:0.82rem; font-weight:bold;">
        <div>الإجمالي: <span id="ldTotal" style="color:#1d4ed8;">0</span></div>
        <div>السليم: <span id="ldGood" style="color:#15803d;">0</span></div>
        <div>التالف: <span id="ldWastePct" style="color:#15803d;">0%</span></div>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:0.78rem; font-weight:bold;">حالة الآلة وملاحظات الوردية:</label>
        <select id="ldIssueStatus" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:5px;">
          <option value="تعمل بشكل طبيعي">✅ تعمل بشكل طبيعي</option>
          <option value="توقف طارئ / صيانة">⚠️ توقف طارئ / صيانة</option>
        </select>
        <textarea id="ldIssue" rows="2" placeholder="اكتب أي ملاحظات إضافية هنا..." style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:6px;"></textarea>
      </div>

      <div style="display:flex; gap:8px;">
        <button type="button" onclick="saveLeaderProductionReport()" style="flex:1; background:#15803d; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer;">💾 حفظ وإرسال للتقرير الرسمي</button>
        <button type="button" onclick="if(typeof openShiftReport==='function') openShiftReport();" style="background:#1e3a8a; color:#fff; border:none; padding:10px 14px; border-radius:6px; font-weight:bold; cursor:pointer;">📄 معاينة التقرير</button>
      </div>
      <button type="button" onclick="openLeaderExitPermit()" style="width:100%; background:#b45309; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; margin-top:8px;">🚪 إذن خروج الموظف</button>
      <button type="button" onclick="openLeaderMaintenanceJob()" style="width:100%; background:#7c2d12; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; margin-top:8px;">🛠️ طلب صيانة الآلة (نموذج A4)</button>
      <div id="leaderExitPermitPanel" style="display:none;"></div>
      <div id="leaderMaintenanceJobPanel" style="display:none;"></div>
    </div>
  `;
  loadLeaderCrew();
}

function getCrewListForMachineShift(m, s) {
  const roles = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders))
    ? roleHeaders
    : [
        { key: "op1", title: "مشغل آلة أول" },
        { key: "asst", title: "مساعد فني" },
        { key: "daily", title: "عامل يومي" },
        { key: "sticker", title: "عامل ستيكر" }
      ];

  let crew = [];
  if (typeof appState !== "undefined" && appState.schedule) {
    roles.forEach(r => {
      const emps = appState.schedule[`m${m}_s${s}_${r.key}`] || [];
      emps.forEach((emp, idx) => {
        const uid = `m${m}_s${s}_${r.key}_${idx}`;
        if (leaderAttendance[uid] === undefined) leaderAttendance[uid] = true;
        if (leaderWorkHours[uid] === undefined) leaderWorkHours[uid] = "8 ساعات";
        crew.push({
          uid,
          name: emp.name || "",
          comp: emp.comp || "",
          role: r.title,
          present: leaderAttendance[uid],
          hours: leaderWorkHours[uid]
        });
      });
    });
  }
  return crew;
}

function loadLeaderCrew() {
  const mEl = document.getElementById("ldMachine");
  const sEl = document.getElementById("ldShift");
  const listBox = document.getElementById("ldCrewList");
  if (!mEl || !sEl || !listBox) return;

  const crew = getCrewListForMachineShift(mEl.value, sEl.value);

  if (crew.length === 0) {
    listBox.innerHTML = `<div style="color:#b91c1c; font-size:0.82rem; padding:6px; background:#fef2f2; border-radius:6px;">⚠️ لا يوجد موظفون مجدولون لهذه الآلة وهذه الوردية في الجدول بعد.</div>`;
    return;
  }

  listBox.innerHTML = crew.map((emp, i) => {
    const isPresent = emp.present;
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:7px 8px; border:1px solid #cbd5e1; background:#f8fafc; border-radius:6px; margin-bottom:5px; color:#0f172a;">
        <div style="flex:1;">
          <div style="font-weight:bold; font-size:0.84rem;">${i + 1}. ${emp.name}</div>
          <small style="color:#475569;">رقم الكمبيوتر: <strong>${emp.comp}</strong> | ${emp.role}</small>
        </div>
        <select onchange="changeLeaderEmpHours('${emp.uid}', this.value)" ${!isPresent ? 'disabled' : ''}
          style="padding:4px 6px; border-radius:5px; border:1px solid #94a3b8; font-size:0.78rem; font-weight:bold; background:${isPresent ? '#fff' : '#e2e8f0'};">
          <option value="8 ساعات" ${emp.hours === '8 ساعات' ? 'selected' : ''}>8 ساعات</option>
          <option value="4 ساعات" ${emp.hours === '4 ساعات' ? 'selected' : ''}>4 ساعات</option>
          <option value="6 ساعات" ${emp.hours === '6 ساعات' ? 'selected' : ''}>6 ساعات</option>
          <option value="12 ساعة" ${emp.hours === '12 ساعة' ? 'selected' : ''}>12 ساعة</option>
        </select>
        <button type="button" onclick="toggleLeaderEmp('${emp.uid}')"
          style="border:none; border-radius:6px; padding:5px 9px; font-weight:bold; cursor:pointer; font-size:0.76rem;
          background:${isPresent ? '#15803d' : '#dc2626'}; color:#fff;">
          ${isPresent ? 'حاضر ✅' : 'غائب ❌'}
        </button>
      </div>`;
  }).join("");
}

function toggleLeaderEmp(uid) {
  leaderAttendance[uid] = !leaderAttendance[uid];
  loadLeaderCrew();
}

function changeLeaderEmpHours(uid, val) {
  leaderWorkHours[uid] = val;
}

function calcLeaderStats() {
  const start = +document.getElementById("ldStart").value || 0;
  const end = +document.getElementById("ldEnd").value || 0;
  const waste = +document.getElementById("ldWaste").value || 0;

  const total = Math.max(0, end - start);
  const good = Math.max(0, total - waste);
  const pct = total > 0 ? ((waste / total) * 100).toFixed(2) : "0";

  document.getElementById("ldTotal").innerText = total.toLocaleString();
  document.getElementById("ldGood").innerText = good.toLocaleString();
  const pctEl = document.getElementById("ldWastePct");
  pctEl.innerText = `${pct}%`;
  pctEl.style.color = parseFloat(pct) > 5 ? "#dc2626" : "#15803d";
}

function getAttendanceSummaryText(m, s) {
  const crew = getCrewListForMachineShift(m, s);
  let presentDetails = [];
  let absentNames = [];

  crew.forEach(emp => {
    if (emp.present) {
      presentDetails.push(`${emp.name} (${emp.hours})`);
    } else {
      absentNames.push(emp.name);
    }
  });

  return {
    crew: crew.filter(c => c.present),
    presentCount: presentDetails.length,
    absentCount: absentNames.length,
    text: `الحضور (${presentDetails.length}): ${presentDetails.join("، ") || "لا أحد"} | الغياب (${absentNames.length}): ${absentNames.join("، ") || "لا يوجد"}`
  };
}

async function saveLeaderProductionReport() {
  const m = document.getElementById("ldMachine").value;
  const s = document.getElementById("ldShift").value;
  const shiftNames = ["الصباح", "مساء", "الليل"];
  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

  const start = +document.getElementById("ldStart").value || 0;
  const end = +document.getElementById("ldEnd").value || 0;
  const waste = +document.getElementById("ldWaste").value || 0;
  const total = Math.max(0, end - start);
  const good = Math.max(0, total - waste);
  const pct = total > 0 ? ((waste / total) * 100).toFixed(2) : "0";

  const sigInfo = document.getElementById("ldSigInfo").value.trim() || "غير محدد";
  const issue = document.getElementById("ldIssue").value.trim() || "لا توجد ملاحظات";
  const status = document.getElementById("ldIssueStatus").value;
  const att = getAttendanceSummaryText(m, s);

  if (typeof appState === "undefined") return alert("قاعدة البيانات غير جاهزة");
  if (!Array.isArray(appState.reports)) appState.reports = new Array();

  const reportPayload = {
    machineIdx: +m,
    machineName: machines[m],
    shiftIdx: +s,
    shiftName: shiftNames[s],
    date: new Date().toISOString().slice(0, 10),
    dayName: new Date().toLocaleDateString("ar-SA", { weekday: "long" }),
    sig: sigInfo,
    start: start,
    end: end,
    total: total,
    good: good,
    waste: waste,
    workers: att.crew,
    remarks: `${status} - ${issue} | ${att.text}`
  };

  appState.latestOfficialReport = reportPayload;

  appState.reports.unshift({
    machine: `🖨️ تقرير إنتاج قائد الآلة: ${machines[m]} - ${shiftNames[s]}`,
    date: new Date().toLocaleString("ar-SA"),
    done: `الملزمة: ${sigInfo} | العداد: (${start} ➔ ${end}) | السليم: ${good.toLocaleString()} | الحضور: ${att.presentCount}`,
    dropped: `التالف: ${waste.toLocaleString()} (${pct}%) | الحالة: ${status} | ملاحظات: ${issue}`,
    rawProData: reportPayload
  });

  if (typeof renderReports === "function") renderReports();
  if (typeof saveToCloud === "function") await saveToCloud();
  alert("✅ تم حفظ التقرير وتعبئة بيانات العمال وساعات دوامهم في التقرير الرسمي بنجاح!");
}

function openLeaderExitPermit() {
  const panel = document.getElementById("leaderExitPermitPanel");
  const mEl = document.getElementById("ldMachine");
  const sEl = document.getElementById("ldShift");
  if (!panel || !mEl || !sEl) return;

  const m = Number(mEl.value);
  const s = Number(sEl.value);
  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftNames = ["الصباح", "المساء", "الليل"];
  const crew = getCrewListForMachineShift(m, s).filter(emp => emp.present);
  const employeeOptions = crew.length
    ? crew.map((emp, idx) => `<option value="${idx}" data-name="${emp.name}" data-comp="${emp.comp}">${emp.name} — ${emp.comp}</option>`).join("")
    : `<option value="">لا يوجد موظفون حاضرين</option>`;
  const now = new Date();
  const timeNow = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const returnNow = new Date(now.getTime() + 60 * 60 * 1000);
  const timeReturn = `${String(returnNow.getHours()).padStart(2, "0")}:${String(returnNow.getMinutes()).padStart(2, "0")}`;
  const dateNow = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const permitNumber = String((appState.exitPermits || []).length + 1).padStart(3, "0");
  const machineOptions = machines.map((name, idx) => `<option value="${idx}" ${idx === m ? "selected" : ""}>${name}</option>`).join("");
  const shiftOptions = shiftNames.map((name, idx) => `<option value="${idx}" ${idx === s ? "selected" : ""}>${name}</option>`).join("");

  panel.style.display = "block";
  panel.innerHTML = `
    <div style="margin-top:10px;padding:10px;border:1.5px solid #cbd5e1;border-radius:10px;background:#f8fafc;">
      <strong style="display:block;color:#1e3a8a;margin-bottom:8px;">🚪 تعبئة إذن الخروج تلقائياً</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <label style="font-size:.76rem;font-weight:bold;">الموظف
          <select id="exitEmployee" onchange="updateLeaderExitEmployee()">${employeeOptions}</select>
        </label>
        <label style="font-size:.76rem;font-weight:bold;">رقم الكمبيوتر
          <input id="exitComputer" type="text" inputmode="numeric" oninput="updateLeaderExitComputer()" placeholder="أدخل رقم الكمبيوتر">
        </label>
        <label style="font-size:.76rem;font-weight:bold;">رقم الإذن
          <input id="exitNumber" type="text" value="${permitNumber}" oninput="updateLeaderExitPermitPreview()">
        </label>
        <label style="font-size:.76rem;font-weight:bold;">التاريخ
          <input id="exitDate" type="date" value="${dateNow}" onchange="updateLeaderExitPermitPreview()">
        </label>
        <label style="font-size:.76rem;font-weight:bold;">الآلة
          <select id="exitMachine" onchange="updateLeaderExitContext()">${machineOptions}</select>
        </label>
        <label style="font-size:.76rem;font-weight:bold;">الوردية
          <select id="exitShift" onchange="updateLeaderExitContext()">${shiftOptions}</select>
        </label>
        <label style="font-size:.76rem;font-weight:bold;">وقت المغادرة
          <input id="exitDeparture" type="time" value="${timeNow}" oninput="updateLeaderExitDeparture()" onchange="updateLeaderExitDeparture()">
        </label>
        <label style="font-size:.76rem;font-weight:bold;">عدد ساعات الخروج
          <input id="exitDuration" type="number" min="0" step="0.25" value="1" oninput="updateLeaderExitDuration()" onchange="updateLeaderExitDuration()" inputmode="decimal">
        </label>
        <label style="font-size:.76rem;font-weight:bold;">وقت العودة المتوقع
          <input id="exitReturn" type="time" value="${timeReturn}" readonly aria-live="polite">
        </label>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" onclick="printLeaderExitPermit()" style="flex:1;background:#1e3a8a;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:bold;">📤 إرسال للمسؤول وطباعة / PDF</button>
        <button type="button" onclick="document.getElementById('leaderExitPermitPanel').style.display='none'" style="background:#e2e8f0;color:#0f172a;border:none;padding:9px;border-radius:7px;font-weight:bold;">إغلاق</button>
      </div>
      <div id="leaderExitPermitPreview"></div>
    </div>
  `;
  updateLeaderExitContext();
}

function updateLeaderExitContext() {
  const machineSelect = document.getElementById("exitMachine");
  const shiftSelect = document.getElementById("exitShift");
  const employeeSelect = document.getElementById("exitEmployee");
  if (!machineSelect || !shiftSelect || !employeeSelect) return;

  const m = Number(machineSelect.value);
  const s = Number(shiftSelect.value);
  const crew = getCrewListForMachineShift(m, s).filter(emp => emp.present);
  employeeSelect.innerHTML = crew.length
    ? crew.map((emp, idx) => `<option value="${idx}" data-name="${emp.name}" data-comp="${emp.comp}">${emp.name} — ${emp.comp}</option>`).join("")
    : `<option value="">لا يوجد موظفون حاضرين</option>`;
  updateLeaderExitEmployee();
}

function updateLeaderExitEmployee() {
  const select = document.getElementById("exitEmployee");
  const computer = document.getElementById("exitComputer");
  if (!select || !computer) return;
  const selected = select.options[select.selectedIndex];
  computer.value = selected ? (selected.dataset.comp || "") : "";
  updateLeaderExitPermitPreview();
}

function updateLeaderExitComputer() {
  const select = document.getElementById("exitEmployee");
  const computer = document.getElementById("exitComputer");
  if (!select || !computer) return;

  const entered = computer.value.trim();
  if (!entered) return;

  for (let i = 0; i < select.options.length; i++) {
    const option = select.options[i];
    if ((option.dataset.comp || "").trim() === entered) {
      select.selectedIndex = i;
      updateLeaderExitPermitPreview();
      return;
    }
  }

  updateLeaderExitPermitPreview();
}

function updateLeaderExitDeparture() {
  updateLeaderExitReturn();
}

function updateLeaderExitDuration() {
  updateLeaderExitReturn();
}

function updateLeaderExitReturn() {
  const departure = document.getElementById("exitDeparture");
  const returnTime = document.getElementById("exitReturn");
  const duration = document.getElementById("exitDuration");
  if (!departure || !returnTime || !duration) return;

  const hoursToExit = Number(duration.value);
  if (!duration.value || !Number.isFinite(hoursToExit) || hoursToExit < 0) {
    returnTime.value = "";
  } else if (/^([01]\d|2[0-3]):[0-5]\d$/.test(departure.value)) {
    const [hours, minutes] = departure.value.split(":").map(Number);
    const totalMinutes = (hours * 60 + minutes + Math.round(hoursToExit * 60)) % (24 * 60);
    returnTime.value = `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
  }

  updateLeaderExitPermitPreview();
}

function getLeaderExitPermitData() {
  const select = document.getElementById("exitEmployee");
  const selected = select ? select.options[select.selectedIndex] : null;
  const machineSelect = document.getElementById("exitMachine");
  const shiftSelect = document.getElementById("exitShift");
  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftNames = ["الصباح", "المساء", "الليل"];
  const dateInput = document.getElementById("exitDate");
  const date = dateInput && dateInput.value
    ? new Date(dateInput.value + "T12:00:00").toLocaleDateString("ar-SA")
    : "";
  return {
    number: document.getElementById("exitNumber")?.value || "",
    date,
    machine: machineSelect ? (machines[Number(machineSelect.value)] || "") : "",
    shift: shiftSelect ? (shiftNames[Number(shiftSelect.value)] || "") : "",
    employee: selected ? (selected.dataset.name || "") : "",
    computer: document.getElementById("exitComputer")?.value || "",
    departure: document.getElementById("exitDeparture")?.value || "",
    duration: document.getElementById("exitDuration")?.value || "",
    returnTime: document.getElementById("exitReturn")?.value || ""
  };
}

function updateLeaderExitPermitPreview() {
  const preview = document.getElementById("leaderExitPermitPreview");
  if (!preview) return;
  const data = getLeaderExitPermitData();
  preview.innerHTML = `
    <div id="exitPermitPrintSheet" class="leader-exit-permit-sheet" style="width:min(202mm,100%);min-height:280mm;margin:10px auto;padding:14mm;border:1.5px solid #111;background:#fff;color:#111;text-align:right;direction:rtl;box-sizing:border-box;">
      <h2 style="text-align:center;font-size:24px;margin:0 0 18px;">إذن خروج</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:18px;">
        <tr><td style="padding:8px;width:50%;">الرقم: ${data.number}</td><td style="padding:8px;">التاريخ: ${data.date}</td></tr>
      </table>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr><td style="border-top:1px solid #000;border-bottom:1px solid #000;padding:12px;">اسم الموظف: ${data.employee}</td></tr>
        <tr><td style="border-bottom:1px solid #000;padding:12px;">رقم الكمبيوتر: ${data.computer}</td></tr>
        <tr><td style="border-bottom:1px solid #000;padding:12px;">الآلة: ${data.machine} &nbsp;&nbsp; قسم الطباعة الشريطية</td></tr>
        <tr><td style="border-bottom:1px solid #000;padding:12px;">الوردية: ${data.shift}</td></tr>
        <tr><td style="border-bottom:1px solid #000;padding:12px;">وقت المغادرة: ${data.departure} &nbsp;&nbsp; مدة الخروج: ${data.duration} ساعة &nbsp;&nbsp; وقت العودة المتوقع: ${data.returnTime}</td></tr>
      </table>
      <table style="width:100%;border-collapse:collapse;margin-top:155px;">
        <tr>
          <th style="border:1px solid #000;padding:8px;">توقيع الموظف</th>
          <th style="border:1px solid #000;padding:8px;">توقيع قائد الآلة</th>
          <th style="border:1px solid #000;padding:8px;">توقيع المسؤول</th>
        </tr>
        <tr><td style="border:1px solid #000;height:50px;"></td><td style="border:1px solid #000;height:50px;"></td><td style="border:1px solid #000;height:50px;"></td></tr>
      </table>
    </div>
  `;
}

async function printLeaderExitPermit() {
  updateLeaderExitPermitPreview();
  const data = getLeaderExitPermitData();
  if (!data.employee) return alert("يرجى اختيار موظف قبل طباعة إذن الخروج");

  if (!Array.isArray(appState.exitPermits)) appState.exitPermits = [];
  const record = {
    id: Date.now(),
    ...data,
    createdAt: new Date().toLocaleString("ar-SA"),
    sentToAdmin: true
  };
  appState.exitPermits.unshift(record);
  if (typeof saveToCloud === "function") await saveToCloud();
  if (typeof renderExitPermitsInAdmin === "function") renderExitPermitsInAdmin();
  alert("✅ تم إرسال إذن الخروج إلى المسؤول بنجاح.");

  const styleId = "exit-permit-print-style";
  let style = document.getElementById(styleId);
  if (!style) {
    style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      @page { size:A4 portrait; margin:4mm; }
      @media print {
        body * { visibility:hidden !important; }
        #exitPermitPrintSheet, #exitPermitPrintSheet * { visibility:visible !important; }
        #exitPermitPrintSheet { position:fixed !important; inset:0 !important; width:202mm !important; min-height:289mm !important; margin:0 !important; padding:14mm !important; border:1.5px solid #000 !important; }
      }
    `;
    document.head.appendChild(style);
  }
  window.print();
}

function renderExitPermitsInAdmin() {
  const summaryBox = document.getElementById("adminSummaryBox");
  if (!summaryBox) return;

  let holder = document.getElementById("adminExitPermits");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "adminExitPermits";
    holder.style.marginBottom = "10px";
    summaryBox.parentNode.insertBefore(holder, summaryBox.nextSibling);
  }

  const permits = Array.isArray(appState.exitPermits) ? appState.exitPermits : [];
  if (!permits.length) {
    holder.innerHTML = "";
    return;
  }

  holder.innerHTML = `
    <div style="font-weight:800;font-size:.78rem;margin:8px 0;">🚪 أذونات الخروج الواردة:</div>
    ${permits.map(p => `
      <div class="item-card" style="border-right:4px solid #b45309;background:#fffbeb;color:#0f172a;">
        <div style="display:flex;justify-content:space-between;gap:6px;">
          <strong>إذن خروج رقم ${p.number || "—"}</strong>
          <span style="background:#dcfce7;color:#166534;border-radius:5px;padding:2px 6px;font-size:.68rem;font-weight:bold;">تم الإرسال ✅</span>
        </div>
        <div style="margin-top:5px;">الموظف: <b>${p.employee}</b> | الكمبيوتر: <b>${p.computer}</b></div>
        <div>الآلة: ${p.machine} | الوردية: ${p.shift}</div>
        <div>المغادرة: ${p.departure || "—"} | المدة: ${p.duration ? `${p.duration} ساعة` : "—"} | العودة: ${p.returnTime || "—"}</div>
        <small style="color:#64748b;">${p.createdAt || ""}</small>
        <button type="button" onclick="openSavedExitPermit(${p.id})" style="margin-top:6px;width:100%;background:#1e3a8a;color:#fff;border:none;padding:7px;border-radius:6px;font-weight:bold;">📄 عرض إذن الخروج</button>
        ${isAdmin && adminSessionVerified ? `<button type="button" onclick="deleteExitPermit(${Number(p.id)})" style="margin-top:6px;width:100%;background:#dc2626;color:#fff;border:none;padding:7px;border-radius:6px;font-weight:bold;">🗑️ حذف إذن الخروج</button>` : ""}
      </div>
    `).join("")}
  `;
}

async function deleteExitPermit(id) {
  if (!requireAdminGuard()) return;

  const permits = Array.isArray(appState.exitPermits) ? appState.exitPermits : [];
  const permitIndex = permits.findIndex(permit => String(permit.id) === String(id));
  if (permitIndex === -1) return alert("تعذر العثور على إذن الخروج.");

  const permitNumber = permits[permitIndex].number || "—";
  if (!confirm(`هل تريد حذف إذن الخروج رقم ${permitNumber}؟`)) return;

  permits.splice(permitIndex, 1);
  appState.exitPermits = permits;
  await saveToCloud();
  renderExitPermitsInAdmin();
  alert("✅ تم حذف إذن الخروج.");
}

function openSavedExitPermit(id) {
  const permit = (appState.exitPermits || []).find(p => String(p.id) === String(id));
  if (!permit) return alert("تعذر العثور على إذن الخروج.");

  const oldPanel = document.getElementById("savedExitPermitModal");
  if (oldPanel) oldPanel.remove();
  const modal = document.createElement("div");
  modal.id = "savedExitPermitModal";
  modal.style.cssText = "position:fixed;z-index:3000;inset:0;background:rgba(15,23,42,.75);overflow:auto;padding:12px;";
  modal.innerHTML = `
    <div style="width:100%;max-width:760px;margin:0 auto;background:#fff;padding:8px;box-sizing:border-box;">
      <div style="display:flex;justify-content:flex-end;gap:6px;margin-bottom:8px;">
        <button type="button" onclick="printSavedExitPermit(${permit.id})" style="background:#1e3a8a;color:#fff;border:none;padding:7px 10px;border-radius:6px;font-weight:bold;">🖨️ طباعة / PDF</button>
        <button type="button" onclick="this.closest('#savedExitPermitModal').remove()" style="background:#dc2626;color:#fff;border:none;padding:7px 10px;border-radius:6px;font-weight:bold;">إغلاق</button>
      </div>
      <div id="savedExitPermitPrintSheet" class="leader-exit-permit-sheet" style="width:min(202mm,100%);min-height:280mm;margin:0 auto;padding:14mm;border:1.5px solid #111;background:#fff;color:#111;text-align:right;direction:rtl;box-sizing:border-box;">
        <h2 style="text-align:center;font-size:24px;margin:0 0 18px;">إذن خروج</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;"><tr><td style="padding:8px;width:50%;">الرقم: ${permit.number}</td><td style="padding:8px;">التاريخ: ${permit.date}</td></tr></table>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          <tr><td style="border-top:1px solid #000;border-bottom:1px solid #000;padding:12px;">اسم الموظف: ${permit.employee}</td></tr>
          <tr><td style="border-bottom:1px solid #000;padding:12px;">رقم الكمبيوتر: ${permit.computer}</td></tr>
          <tr><td style="border-bottom:1px solid #000;padding:12px;">الآلة: ${permit.machine} &nbsp;&nbsp; قسم الطباعة الشريطية</td></tr>
          <tr><td style="border-bottom:1px solid #000;padding:12px;">الوردية: ${permit.shift}</td></tr>
          <tr><td style="border-bottom:1px solid #000;padding:12px;">وقت المغادرة: ${permit.departure} &nbsp;&nbsp; مدة الخروج: ${permit.duration || "—"} ساعة &nbsp;&nbsp; وقت العودة المتوقع: ${permit.returnTime}</td></tr>
        </table>
        <table style="width:100%;border-collapse:collapse;margin-top:155px;">
          <tr><th style="border:1px solid #000;padding:8px;">توقيع الموظف</th><th style="border:1px solid #000;padding:8px;">توقيع قائد الآلة</th><th style="border:1px solid #000;padding:8px;">توقيع المسؤول</th></tr>
          <tr><td style="border:1px solid #000;height:50px;"></td><td style="border:1px solid #000;height:50px;"></td><td style="border:1px solid #000;height:50px;"></td></tr>
        </table>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function printSavedExitPermit(id) {
  const sheet = document.getElementById("savedExitPermitPrintSheet");
  if (!sheet) return;

  const styleId = "saved-exit-permit-print-style";
  let style = document.getElementById(styleId);
  if (!style) {
    style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      @page { size:A4 portrait; margin:4mm; }
      @media print {
        body * { visibility:hidden !important; }
        #savedExitPermitPrintSheet, #savedExitPermitPrintSheet * { visibility:visible !important; }
        #savedExitPermitPrintSheet { position:fixed !important; inset:0 !important; width:202mm !important; min-height:289mm !important; margin:0 !important; padding:14mm !important; border:1.5px solid #000 !important; background:#fff !important; }
      }
    `;
    document.head.appendChild(style);
  }
  window.print();
}

function escapeMaintenanceJobText(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openLeaderMaintenanceJob() {
  const panel = document.getElementById("leaderMaintenanceJobPanel");
  if (!panel) return;
  const mEl = document.getElementById("ldMachine");
  const sEl = document.getElementById("ldShift");
  const m = mEl ? Number(mEl.value) : 0;
  const s = sEl ? Number(sEl.value) : 0;
  const machines = typeof machineNames !== "undefined" ? machineNames : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const shiftNames = ["الصباح", "المساء", "الليل"];
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const number = String((appState.maintenanceJobSheets || []).length + 1).padStart(3, "0");

  panel.style.display = "block";
  panel.innerHTML = `
    <div style="margin-top:10px;padding:10px;border:1.5px solid #cbd5e1;border-radius:10px;background:#f8fafc;">
      <strong style="display:block;color:#7c2d12;margin-bottom:8px;">🛠️ تعبئة نموذج طلب صيانة الآلة</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <label style="font-size:.76rem;font-weight:bold;">رقم الطلب<input id="mjsNumber" value="${number}"></label>
        <label style="font-size:.76rem;font-weight:bold;">التاريخ<input id="mjsDate" type="date" value="${date}" onchange="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">القسم<input id="mjsSection" value="الطباعة الشريطية" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">رمز الآلة<input id="mjsMachineCode" value="" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">الآلة
          <select id="mjsMachine" onchange="updateLeaderMaintenancePreview()">${machines.map((name, i) => `<option value="${i}" ${i === m ? "selected" : ""}>${name}</option>`).join("")}</select>
        </label>
        <label style="font-size:.76rem;font-weight:bold;">الوردية
          <select id="mjsShift" onchange="updateLeaderMaintenancePreview()">${shiftNames.map((name, i) => `<option value="${i}" ${i === s ? "selected" : ""}>${name}</option>`).join("")}</select>
        </label>
        <label style="font-size:.76rem;font-weight:bold;">وقت بداية العطل<input id="mjsFrom" type="time" value="${time}" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">وقت نهاية العطل<input id="mjsTo" type="time" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">الإنتاج المفقود<input id="mjsLoss" type="number" min="0" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">عدد تقنيي الصيانة<input id="mjsTechs" type="number" min="0" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">رقم MRM<input id="mjsMrm" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">المسؤول عن التشغيل<input id="mjsResponsible" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">وقت المسؤل عن التشغيل<input id="mjsResponsibleTime" type="time" oninput="updateLeaderMaintenancePreview()"></label>
        <label style="font-size:.76rem;font-weight:bold;">وقت توقف العامل<input id="mjsOperatorTime" type="time" oninput="updateLeaderMaintenancePreview()"></label>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:6px 0;font-size:.76rem;">
        ${["التوقف","التشابك","التشخيص","التصحيح","التنظيف","ملاحظات"].map((label, i) => `<label><input type="checkbox" id="mjsCheck${i}" onchange="updateLeaderMaintenancePreview()" style="width:auto;margin:0 3px;">${label}</label>`).join("")}
      </div>
      <label style="font-size:.76rem;font-weight:bold;">وصف العطل<textarea id="mjsDescription" rows="3" oninput="updateLeaderMaintenancePreview()"></textarea></label>
      <div style="display:flex;gap:8px;">
        <button type="button" onclick="sendLeaderMaintenanceJob()" style="flex:1;background:#15803d;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:bold;">📤 إرسال للصيانة والمسؤول</button>
        <button type="button" onclick="document.getElementById('leaderMaintenanceJobPanel').style.display='none'" style="background:#e2e8f0;color:#0f172a;border:none;padding:9px;border-radius:7px;font-weight:bold;">إغلاق</button>
      </div>
      <div id="leaderMaintenancePreview"></div>
    </div>
  `;
  updateLeaderMaintenancePreview();
}

function getLeaderMaintenanceJobData() {
  const machine = document.getElementById("mjsMachine");
  const shift = document.getElementById("mjsShift");
  const checks = [];
  for (let i = 0; i < 6; i++) {
    const el = document.getElementById(`mjsCheck${i}`);
    if (el && el.checked) checks.push(["التوقف","التشابك","التشخيص","التصحيح","التنظيف","ملاحظات"][i]);
  }
  return {
    number: document.getElementById("mjsNumber")?.value.trim() || "",
    date: document.getElementById("mjsDate")?.value || "",
    section: document.getElementById("mjsSection")?.value.trim() || "",
    machineCode: document.getElementById("mjsMachineCode")?.value.trim() || "",
    machineIdx: machine ? Number(machine.value) : 0,
    machine: machine ? machineNames[Number(machine.value)] : "",
    shiftIdx: shift ? Number(shift.value) : 0,
    shift: shift ? ["الصباح","المساء","الليل"][Number(shift.value)] : "",
    from: document.getElementById("mjsFrom")?.value || "",
    to: document.getElementById("mjsTo")?.value || "",
    loss: document.getElementById("mjsLoss")?.value || "",
    techs: document.getElementById("mjsTechs")?.value || "",
    mrm: document.getElementById("mjsMrm")?.value.trim() || "",
    responsible: document.getElementById("mjsResponsible")?.value.trim() || "",
    responsibleTime: document.getElementById("mjsResponsibleTime")?.value || "",
    operatorTime: document.getElementById("mjsOperatorTime")?.value || "",
    checks,
    description: document.getElementById("mjsDescription")?.value.trim() || ""
  };
}

function maintenanceSheetHtml(sheet) {
  const d = sheet.leader || {};
  const checks = Array.isArray(d.checks) ? d.checks : [];
  const checkText = ["التوقف","التشابك","التشخيص","التصحيح","التنظيف","ملاحظات"].map(label => `${checks.includes(label) ? "☑" : "☐"} ${label}`).join(" &nbsp; ");
  return `
    <div class="maintenance-job-sheet" id="maintenanceJobPrintSheet-${sheet.id}">
      <div class="mjs-header">
        <div class="mjs-logo">ختم القسم</div>
        <div class="mjs-title">Machine Maintenance Job Sheet Request<br><small>طلب عمل صيانة الآلة</small></div>
        <div style="text-align:left;font-weight:bold;">UNIT: ${escapeMaintenanceJobText(d.section || "المعالجة")}<br>DEPT: Maintenance</div>
      </div>
      <div class="mjs-meta">
        <div class="mjs-line"><strong>القسم / Section:</strong> ${escapeMaintenanceJobText(d.section)}</div>
        <div class="mjs-line"><strong>رمز الآلة / Machine Code:</strong> ${escapeMaintenanceJobText(d.machineCode)}</div>
        <div class="mjs-line"><strong>رقم الطلب:</strong> ${escapeMaintenanceJobText(d.number)}</div>
        <div class="mjs-line"><strong>التاريخ / Date:</strong> ${escapeMaintenanceJobText(d.date)}</div>
      </div>
      <div class="mjs-grid">
        <div class="mjs-grid-cell"><strong>الآلة:</strong> ${escapeMaintenanceJobText(d.machine)}</div>
        <div class="mjs-grid-cell"><strong>الوردية:</strong> ${escapeMaintenanceJobText(d.shift)}</div>
        <div class="mjs-grid-cell"><strong>وقت العطل من:</strong> ${escapeMaintenanceJobText(d.from)}</div>
        <div class="mjs-grid-cell"><strong>إلى:</strong> ${escapeMaintenanceJobText(d.to)}</div>
        <div class="mjs-grid-cell"><strong>الإنتاج المفقود:</strong> ${escapeMaintenanceJobText(d.loss)}</div>
        <div class="mjs-grid-cell"><strong>عدد تقنيي الصيانة:</strong> ${escapeMaintenanceJobText(d.techs)}</div>
        <div class="mjs-grid-cell"><strong>MRMI / MRM رقم:</strong> ${escapeMaintenanceJobText(d.mrm)}</div>
        <div class="mjs-grid-cell"><strong>المسؤول عن التشغيل:</strong> ${escapeMaintenanceJobText(d.responsible)}</div>
        <div class="mjs-grid-cell"><strong>وقت المسؤول:</strong> ${escapeMaintenanceJobText(d.responsibleTime)}</div>
        <div class="mjs-grid-cell"><strong>وقت توقف العامل:</strong> ${escapeMaintenanceJobText(d.operatorTime)}</div>
      </div>
      <div class="mjs-checks">${["التوقف","التشابك","التشخيص","التصحيح","التنظيف","ملاحظات"].map(label => `<div class="mjs-check">${checks.includes(label) ? "☑" : "☐"}<br>${label}</div>`).join("")}</div>
      <div class="mjs-box">
        <div class="mjs-box-label">وصف العطل / Maintenance Repair Description</div>
        ${escapeMaintenanceJobText(d.description || "—")}
      </div>
      <div class="mjs-box" style="min-height:34mm;">
        <div class="mjs-box-label">ما قام به قسم الصيانة / Maintenance Work</div>
        ${escapeMaintenanceJobText(sheet.maintenance && sheet.maintenance.work ? sheet.maintenance.work : "—")}
      </div>
      <div class="mjs-signatures">
        <div><strong>قائد الآلة</strong><br>${escapeMaintenanceJobText(d.responsible || "")}</div>
        <div><strong>قسم الصيانة</strong><br>${escapeMaintenanceJobText(sheet.maintenance && sheet.maintenance.technician ? sheet.maintenance.technician : "")}</div>
        <div><strong>المسؤول</strong><br>${escapeMaintenanceJobText(sheet.admin && sheet.admin.responsible ? sheet.admin.responsible : "")}</div>
      </div>
    </div>
  `;
}

function updateLeaderMaintenancePreview() {
  const preview = document.getElementById("leaderMaintenancePreview");
  if (!preview) return;
  preview.innerHTML = maintenanceSheetHtml({ id: "preview", leader: getLeaderMaintenanceJobData(), maintenance: {}, admin: {} });
}

async function sendLeaderMaintenanceJob() {
  const leader = getLeaderMaintenanceJobData();
  if (!leader.description) return alert("يرجى كتابة وصف العطل قبل الإرسال.");
  if (!Array.isArray(appState.maintenanceJobSheets)) appState.maintenanceJobSheets = [];
  const sheet = {
    id: Date.now(),
    leader,
    maintenance: { work: "", technician: "", time: "", status: "قيد الصيانة" },
    admin: { responsible: "", time: "", notes: "" },
    createdAt: new Date().toLocaleString("ar-SA")
  };
  appState.maintenanceJobSheets.unshift(sheet);
  await saveToCloud();
  if (typeof renderMaintenanceJobsInAdmin === "function") renderMaintenanceJobsInAdmin();
  if (typeof renderMaint === "function") renderMaint();
  alert("✅ تم إرسال نموذج الصيانة إلى قسم الصيانة والمسؤول وحفظه.");
  openMaintenanceJobModal(sheet.id);
}

function renderMaintenanceJobCard(sheet, mode) {
  const d = sheet.leader || {};
  const locked = mode !== "admin" && mode !== "maint";
  const maintFields = mode === "maint" ? `
    <textarea id="mjs-maint-work-${sheet.id}" rows="3" placeholder="عمل الصيانة..." style="margin-top:6px;">${escapeMaintenanceJobText(sheet.maintenance?.work || "")}</textarea>
    <input id="mjs-maint-tech-${sheet.id}" placeholder="اسم فني الصيانة" value="${escapeMaintenanceJobText(sheet.maintenance?.technician || "")}">
    <input id="mjs-maint-time-${sheet.id}" type="time" value="${escapeMaintenanceJobText(sheet.maintenance?.time || "")}">
    <button type="button" onclick="saveMaintenanceJobRepair(${sheet.id})" class="submit-btn" style="background:#15803d;">✅ حفظ إدخال الصيانة</button>
  ` : "";
  return `
    <div class="item-card" style="border-right:4px solid #b45309;background:#fffbeb;">
      <div style="display:flex;justify-content:space-between;gap:6px;"><strong>طلب صيانة ${escapeMaintenanceJobText(d.number || "—")}</strong><small>${escapeMaintenanceJobText(sheet.createdAt || "")}</small></div>
      <div>الآلة: ${escapeMaintenanceJobText(d.machine)} | الوردية: ${escapeMaintenanceJobText(d.shift)}</div>
      <div>العطل: ${escapeMaintenanceJobText(d.description || "—")}</div>
      ${maintFields}
      <button type="button" onclick="openMaintenanceJobModal(${sheet.id})" class="submit-btn" style="background:#1e3a8a;">📄 عرض النموذج A4 كاملاً</button>
    </div>
  `;
}

async function saveMaintenanceJobRepair(id) {
  const sheet = (appState.maintenanceJobSheets || []).find(item => String(item.id) === String(id));
  if (!sheet) return;
  sheet.maintenance = {
    work: document.getElementById(`mjs-maint-work-${id}`)?.value.trim() || "",
    technician: document.getElementById(`mjs-maint-tech-${id}`)?.value.trim() || "",
    time: document.getElementById(`mjs-maint-time-${id}`)?.value || "",
    status: "تمت المعالجة"
  };
  await saveToCloud();
  if (typeof renderMaint === "function") renderMaint();
  if (typeof renderMaintenanceJobsInAdmin === "function") renderMaintenanceJobsInAdmin();
  alert("✅ تم حفظ إدخال قسم الصيانة.");
}

async function saveMaintenanceJobAdmin(id) {
  if (!isAdmin || !adminSessionVerified) return alert("يجب تسجيل دخول المسؤول.");
  const sheet = (appState.maintenanceJobSheets || []).find(item => String(item.id) === String(id));
  if (!sheet) return;
  sheet.admin = {
    responsible: document.getElementById(`mjs-admin-name-${id}`)?.value.trim() || "",
    time: document.getElementById(`mjs-admin-time-${id}`)?.value || "",
    notes: document.getElementById(`mjs-admin-notes-${id}`)?.value.trim() || ""
  };
  await saveToCloud();
  renderMaintenanceJobsInAdmin();
  alert("✅ تم حفظ إدخال المسؤول.");
}

function openMaintenanceJobModal(id) {
  const sheet = (appState.maintenanceJobSheets || []).find(item => String(item.id) === String(id));
  if (!sheet) return;
  const old = document.getElementById("maintenanceJobModal");
  if (old) old.remove();
  const modal = document.createElement("div");
  modal.id = "maintenanceJobModal";
  modal.style.cssText = "position:fixed;z-index:3000;inset:0;background:rgba(15,23,42,.75);overflow:auto;padding:12px;";
  modal.innerHTML = `
    <div style="width:100%;max-width:760px;margin:0 auto;background:#fff;padding:8px;box-sizing:border-box;">
      <div style="display:flex;justify-content:flex-end;gap:6px;margin-bottom:8px;">
        <button type="button" onclick="printMaintenanceJob(${sheet.id})" style="background:#1e3a8a;color:#fff;border:none;padding:7px 10px;border-radius:6px;font-weight:bold;">🖨️ طباعة / PDF A4</button>
        <button type="button" onclick="this.closest('#maintenanceJobModal').remove()" style="background:#dc2626;color:#fff;border:none;padding:7px 10px;border-radius:6px;font-weight:bold;">إغلاق</button>
      </div>
      ${maintenanceSheetHtml(sheet)}
    </div>
  `;
  document.body.appendChild(modal);
}

function printMaintenanceJob(id) {
  const sheet = document.getElementById(`maintenanceJobPrintSheet-${id}`);
  if (!sheet) return;
  window.print();
}

function renderMaintenanceJobsInAdmin() {
  const summaryBox = document.getElementById("adminSummaryBox");
  if (!summaryBox) return;
  let holder = document.getElementById("adminMaintenanceJobSheets");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "adminMaintenanceJobSheets";
    summaryBox.parentNode.insertBefore(holder, summaryBox.nextSibling);
  }
  const sheets = Array.isArray(appState.maintenanceJobSheets) ? appState.maintenanceJobSheets : [];
  if (!sheets.length) { holder.innerHTML = ""; return; }
  holder.innerHTML = `
    <div style="font-weight:800;font-size:.78rem;margin:8px 0;">🛠️ نماذج صيانة الآلة الواردة:</div>
    ${sheets.map(sheet => {
      const d = sheet.leader || {};
      const adminAllowed = isAdmin && adminSessionVerified;
      return `
        <div class="item-card" style="border-right:4px solid #7c2d12;">
          <strong>طلب صيانة ${escapeMaintenanceJobText(d.number || "—")}</strong>
          <div>الآلة: ${escapeMaintenanceJobText(d.machine)} | الوردية: ${escapeMaintenanceJobText(d.shift)} | الحالة: ${escapeMaintenanceJobText(sheet.maintenance?.status || "قيد الصيانة")}</div>
          ${adminAllowed ? `
            <input id="mjs-admin-name-${sheet.id}" placeholder="اسم المسؤول" value="${escapeMaintenanceJobText(sheet.admin?.responsible || "")}">
            <input id="mjs-admin-time-${sheet.id}" type="time" value="${escapeMaintenanceJobText(sheet.admin?.time || "")}">
            <textarea id="mjs-admin-notes-${sheet.id}" rows="2" placeholder="ملاحظات المسؤول">${escapeMaintenanceJobText(sheet.admin?.notes || "")}</textarea>
            <button type="button" onclick="saveMaintenanceJobAdmin(${sheet.id})" class="submit-btn" style="background:#15803d;">✅ حفظ إدخال المسؤول</button>
          ` : ""}
          <button type="button" onclick="openMaintenanceJobModal(${sheet.id})" class="submit-btn" style="background:#1e3a8a;">📄 عرض النموذج A4</button>
          ${adminAllowed ? `<button type="button" onclick="deleteMaintenanceJob(${sheet.id})" class="submit-btn" style="background:#dc2626;">🗑️ حذف النموذج</button>` : ""}
        </div>
      `;
    }).join("")}
  `;
}

async function deleteMaintenanceJob(id) {
  if (!isAdmin || !adminSessionVerified) return;
  if (!confirm("هل تريد حذف نموذج الصيانة؟")) return;
  appState.maintenanceJobSheets = (appState.maintenanceJobSheets || []).filter(sheet => String(sheet.id) !== String(id));
  await saveToCloud();
  renderMaintenanceJobsInAdmin();
  if (typeof renderMaint === "function") renderMaint();
}

setInterval(function () {
  const lv = document.getElementById("leaderView");
  const lc = document.getElementById("leaderContainer");
  if (lv && lv.style.display !== "none" && lc && !document.getElementById("ldMachine")) {
    renderLeader();
  }
}, 500);

if (typeof renderExitPermitsInAdmin === "function") renderExitPermitsInAdmin();
// === عرض الأوراق الواردة من وحدة التغذية وإتاحتها للتعديل لدى قائد الآلة ===
function renderLeaderFeederInbox() {
  const lc = document.getElementById("leaderContainer");
  if (!lc) return;

  let box = document.getElementById("leaderFeederInboxPanel");
  if (!box) {
    box = document.createElement("div");
    box.id = "leaderFeederInboxPanel";
    box.style.marginTop = "12px";
    const card = lc.firstElementChild || lc;
    card.appendChild(box);
  }

  const inbox = (typeof appState !== "undefined" && Array.isArray(appState.leaderInbox))
    ? appState.leaderInbox
    : [];

  if (inbox.length === 0) {
    box.innerHTML = `<div style="padding:8px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:8px; font-size:0.8rem; color:#64748b; text-align:center;">📥 لا توجد أوراق واردة من وحدة التغذية حالياً</div>`;
    return;
  }

  box.innerHTML = `
    <div style="font-weight:800; font-size:0.88rem; color:#15803d; margin-bottom:6px; border-top:2px solid #e2e8f0; padding-top:8px;">
      📥 الأوراق الواردة من وحدة التغذية (${inbox.length}):
    </div>
    <div id="leaderSheetEditHost"></div>
    ${inbox.map(item => `
      <div style="border:1.5px solid #16a34a; background:#f0fdf4; border-radius:8px; padding:9px; margin-bottom:7px; color:#0f172a;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:0.85rem;">${item.title || "ورقة وحدة التغذية"}</strong>
          <small style="color:#475569;">${item.timestamp || item.date || ""}</small>
        </div>
        <div style="font-size:0.78rem; margin:4px 0;">الآلة: <b>${item.machine || "—"}</b></div>
        ${item.shiftMatData
          ? `<button type="button" onclick="openShiftMatForLeaderEdit(${item.id}, 'leaderSheetEditHost')"
               style="width:100%; background:#15803d; color:#fff; border:none; padding:7px; border-radius:6px; font-weight:bold; cursor:pointer; margin-top:4px;">
               ✏️ فتح وتعديل الورقة (حساب التلف والملازم)
             </button>`
          : `<div style="font-size:0.76rem; color:#1e3a8a;">📄 بطاقة بكرات الملزمة (للاطلاع)</div>`
        }
      </div>
    `).join("")}
  `;
}

const _origRenderLeader = window.renderLeader;
if (typeof _origRenderLeader === "function") {
  window.renderLeader = function () {
    _origRenderLeader.apply(this, arguments);
    renderLeaderFeederInbox();
  };
}

setInterval(function () {
  const lv = document.getElementById("leaderView");
  const lc = document.getElementById("leaderContainer");
  if (lv && lv.style.display !== "none" && lc && !document.getElementById("leaderFeederInboxPanel")) {
    renderLeaderFeederInbox();
  }
}, 600);
// === بداية: إضافة زر إرسال تقرير قائد الآلة إلى دائرة الإنتاج (للقراءة فقط) ===
async function sendLeaderDataToProdDept() {
  if (typeof appState === "undefined") return alert("قاعدة البيانات غير جاهزة");

  const m = Number(document.getElementById("ldMachine")?.value || 0);
  const s = Number(document.getElementById("ldShift")?.value || 0);
  const shiftNames = ["الصباح", "المساء", "الليل"];
  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

  const start = +document.getElementById("ldStart")?.value || 0;
  const end = +document.getElementById("ldEnd")?.value || 0;
  const waste = +document.getElementById("ldWaste")?.value || 0;
  const total = Math.max(0, end - start);
  const good = Math.max(0, total - waste);
  const pct = total > 0 ? ((waste / total) * 100).toFixed(2) : "0";

  const sigInfo = document.getElementById("ldSigInfo")?.value?.trim() || "غير محدد";
  const issue = document.getElementById("ldIssue")?.value?.trim() || "لا توجد ملاحظات";
  const status = document.getElementById("ldIssueStatus")?.value || "تعمل بشكل طبيعي";
  const att = (typeof getAttendanceSummaryText === "function")
    ? getAttendanceSummaryText(m, s)
    : { crew: [], presentCount: 0, text: "" };

  const reportPayload = {
    machineIdx: m,
    machineName: machines[m],
    shiftIdx: s,
    shiftName: shiftNames[s],
    date: new Date().toISOString().slice(0, 10),
    dayName: new Date().toLocaleDateString("ar-SA", { weekday: "long" }),
    sig: sigInfo,
    start: start,
    end: end,
    total: total,
    good: good,
    waste: waste,
    workers: att.crew,
    remarks: `${status} - ${issue} | ${att.text}`,
    readOnlyProdDept: true
  };

  if (!Array.isArray(appState.reports)) appState.reports = [];
  if (!Array.isArray(appState.productionDeptCards)) appState.productionDeptCards = [];

  appState.latestOfficialReport = reportPayload;

  appState.reports.unshift({
    machine: `📊 [دائرة الإنتاج] ${machines[m]} - ${shiftNames[s]}`,
    date: new Date().toLocaleString("ar-SA"),
    done: `الملزمة: ${sigInfo} | العداد: (${start} ➔ ${end}) | السليم: ${good.toLocaleString()} | الحضور: ${att.presentCount}`,
    dropped: `التالف: ${waste.toLocaleString()} (${pct}%) | الحالة: ${status} | ملاحظات: ${issue}`,
    rawProData: reportPayload,
    readOnly: true
  });

  appState.productionDeptCards.unshift({
    id: Date.now(),
    type: "leader_production_report",
    title: `تقرير قائد الآلة (${machines[m]} - ${shiftNames[s]})`,
    machine: machines[m],
    shiftIdx: s,
    date: reportPayload.date,
    timestamp: new Date().toLocaleString("ar-SA"),
    readOnly: true,
    rawProData: reportPayload
  });

  if (typeof renderReports === "function") renderReports();
  if (typeof saveToCloud === "function") await saveToCloud();

  alert(`✅ تم إرسال تقرير (${machines[m]} - وردية ${shiftNames[s]}) إلى دائرة الإنتاج (للقراءة فقط) بنجاح!`);
}

function injectLeaderSendToProdBtn() {
  const lc = document.getElementById("leaderContainer");
  if (!lc || document.getElementById("btnLeaderSendToProdDept")) return;

  const targetBtn = lc.querySelector("button[onclick*='saveLeaderProductionReport']");
  if (!targetBtn) return;

  const btn = document.createElement("button");
  btn.id = "btnLeaderSendToProdDept";
  btn.type = "button";
  btn.textContent = "📊 إرسال إلى دائرة الإنتاج (للقراءة فقط)";
  btn.style.cssText = "width:100%; background:#0284c7; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; margin-top:8px;";
  btn.onclick = sendLeaderDataToProdDept;

  targetBtn.parentNode.parentNode.insertBefore(btn, targetBtn.parentNode.nextSibling);
}

setInterval(function () {
  const lv = document.getElementById("leaderView");
  if (lv && lv.style.display !== "none") {
    injectLeaderSendToProdBtn();
  }
}, 500);
// === إرسال بيانات بطاقة قائد الآلة وأسماء الموظفين إلى دائرة الإنتاج ===
async function sendLeaderDataToProdDept() {
  const lv = document.getElementById("leaderView");
  const lc = document.getElementById("leaderContainer");
  if (!lv || !lc) return;

  const mIdx = typeof currentMachine !== "undefined" ? Number(currentMachine) : 0;
  const sIdx = typeof currentShift !== "undefined" ? Number(currentShift) : 0;
  const mList = typeof machineNames !== "undefined"
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const sLabels = ["صباح A.M", "مساء P.M", "ليل NIGHT"];
  const mName = mList[mIdx] || "آلة كومباكتا 1";
  const sName = sLabels[sIdx] || "صباح A.M";

  let sigInfo = "";
  let wasteVal = 0;
  let totalVal = 0;
  let goodVal = 0;
  let remarksVal = "";

  const inputs = Array.from(lc.querySelectorAll("input, select, textarea"));
  inputs.forEach(el => {
    if (el.closest("#shiftReportContainer")) return;
    const val = (el.value || "").trim();
    const prevTxt = (el.parentElement?.textContent || "") + " " + (el.placeholder || "");

    if (prevTxt.includes("الملازم التالفة") || prevTxt.includes("التالف")) {
      wasteVal = parseFloat(val.replace(/,/g, "")) || 0;
    } else if (prevTxt.includes("الملزمة") || prevTxt.includes("الإصدار")) {
      sigInfo = val;
    } else if (el.tagName === "TEXTAREA" || prevTxt.includes("ملاحظات")) {
      if (val) remarksVal = remarksVal ? (remarksVal + " — " + val) : val;
    } else if (el.tagName === "SELECT" && val && !el.id.startsWith("sr")) {
      const selectedText = el.options[el.selectedIndex]?.text || val;
      remarksVal = selectedText + (remarksVal ? (" | " + remarksVal) : "");
    }
  });

  const cardText = lc.innerText || "";
  const totMatch = cardText.match(/الإجمالي:\s*([\d,]+)/);
  const goodMatch = cardText.match(/السليم:\s*([\d,]+)/);
  if (totMatch) totalVal = parseFloat(totMatch[1].replace(/,/g, "")) || 0;
  if (goodMatch) goodVal = parseFloat(goodMatch[1].replace(/,/g, "")) || 0;

  if (!totalVal && document.getElementById("srTotal")) {
    totalVal = parseFloat((document.getElementById("srTotal").textContent || "0").replace(/,/g, "")) || 0;
  }
  if (!goodVal && document.getElementById("srGood")) {
    goodVal = parseFloat((document.getElementById("srGood").textContent || "0").replace(/,/g, "")) || 0;
  }

  const workersList = [];
  if (typeof getCrewListForMachineShift === "function") {
    getCrewListForMachineShift(mIdx, sIdx).forEach(w => {
      if (w && w.name) {
        workersList.push({
          name: w.name,
          comp: w.comp || "—",
          role: w.role || "",
          hours: w.hours || "8 ساعات"
        });
      }
    });
  } else if (typeof appState !== "undefined" && appState.schedule) {
    const roles = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders))
      ? roleHeaders
      : [
          { key: "op1", title: "مشغل آلة أول" },
          { key: "op_first", title: "مشغل آلة أول" },
          { key: "asst", title: "مساعد فني" },
          { key: "tech_assist", title: "مساعد فني" },
          { key: "sticker", title: "عامل ستيكر" },
          { key: "daily", title: "عامل يومي" }
        ];
    roles.forEach(r => {
      const list = appState.schedule[`m${mIdx}_s${sIdx}_${r.key}`] || [];
      list.forEach(emp => {
        if (emp && emp.name) {
          workersList.push({
            name: emp.name,
            comp: emp.comp || "—",
            role: r.title,
            hours: "8 ساعات"
          });
        }
      });
    });
  }

  if (typeof window.appState === "undefined") window.appState = {};
  if (!Array.isArray(appState.lockedLeaderReports)) appState.lockedLeaderReports = [];
  if (!Array.isArray(appState.productionDeptCards)) appState.productionDeptCards = [];

  const nowStr = new Date().toLocaleString("ar-SA");
  const todayIso = new Date().toISOString().slice(0, 10);
  const dayArabic = new Date().toLocaleDateString("ar-SA", { weekday: "long" });
  const recId = Date.now();

  const rawProData = {
    machineName: mName,
    shiftName: sName,
    dayName: dayArabic,
    date: todayIso,
    sig: sigInfo || "—",
    total: totalVal,
    good: goodVal,
    waste: wasteVal,
    hours: "8:00 ساعات",
    remarks: remarksVal || "لا توجد ملاحظات",
    workers: workersList
  };

  appState.lockedLeaderReports.unshift({
    id: recId,
    machine: mName,
    shift: sName,
    dest: "prod_dept",
    total: totalVal,
    good: goodVal,
    waste: wasteVal,
    hours: "8:00 ساعات",
    stops: sigInfo ? `الإصدار / الملزمة: ${sigInfo}` : "—",
    remarks: remarksVal || "لا توجد ملاحظات",
    date: nowStr,
    locked: true,
    rawProData: rawProData
  });

  appState.productionDeptCards.unshift({
    id: recId,
    title: `تقرير إنتاج: ${mName} (${sName})`,
    machine: mName,
    shiftName: sName,
    date: todayIso,
    timestamp: nowStr,
    rawProData: rawProData
  });

  if (typeof renderFlipbookUI === "function") renderFlipbookUI(false);
  if (typeof applyAllUI === "function") applyAllUI();
  if (typeof saveToCloud === "function") await saveToCloud();

  alert(`✅ تم إرسال تقرير (${mName} - ${sName}) إلى دائرة الإنتاج بنجاح!\nالإجمالي: ${totalVal.toLocaleString()} | السليم: ${goodVal.toLocaleString()} | التالف: ${wasteVal.toLocaleString()}`);
}

setInterval(function () {
  const lv = document.getElementById("leaderView");
  if (!lv || lv.style.display === "none") return;

  lv.querySelectorAll("button").forEach(btn => {
    const txt = (btn.textContent || "").trim();
    if (txt.includes("إرسال إلى دائرة الإنتاج") && !btn.dataset.boundProdSend) {
      btn.dataset.boundProdSend = "1";
      btn.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        sendLeaderDataToProdDept();
      };
    }
  });
}, 400);

