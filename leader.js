let leaderAttendance = {};

function renderLeader() {
  const box = document.getElementById("leaderContainer");
  if (!box) return;

  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
  const orders = (typeof appState !== "undefined" && appState.feederOrders) ? appState.feederOrders : [];

  box.innerHTML = `
    <!-- 1. تحضير الطاقم حسب الآلة والوردية -->
    <div class="item-card" style="border-right:4px solid #1e3a8a; margin-bottom:10px;">
      <strong style="color:#1e3a8a; font-size:0.95rem;">1️⃣ تحضير طاقم الوردية</strong>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px;">
        <div>
          <label style="font-size:0.78rem; font-weight:bold;">الآلة:</label>
          <select id="ldMachine" onchange="loadLeaderCrew()">
            ${machines.map((m, i) => `<option value="${i}">${m}</option>`).join("")}
          </select>
        </div>
        <div>
          <label style="font-size:0.78rem; font-weight:bold;">الوردية:</label>
          <select id="ldShift" onchange="loadLeaderCrew()">
            <option value="0">الصباح</option>
            <option value="1">مساء</option>
            <option value="2">الليل</option>
          </select>
        </div>
      </div>

      <div id="ldCrewList" style="margin-top:10px;"></div>

      <button type="button" class="submit-btn" style="background:#1e3a8a; margin-top:8px;" onclick="sendLeaderAttendance()">
        📤 اعتماد وإرسال التحضير للمسؤول
      </button>
    </div>

    <!-- 2. العدادات ونسبة التلف وتقرير الإنتاج -->
    <div class="item-card" style="border-right:4px solid #15803d; margin-bottom:10px;">
      <strong style="color:#15803d; font-size:0.95rem;">2️⃣ العدادات ونسبة التلف وتقرير الإنتاج</strong>
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-top:8px;">
        <div>
          <label style="font-size:0.75rem; font-weight:bold;">عداد البداية:</label>
          <input type="number" id="ldStart" placeholder="0" oninput="calcLeaderStats()" />
        </div>
        <div>
          <label style="font-size:0.75rem; font-weight:bold;">عداد النهاية:</label>
          <input type="number" id="ldEnd" placeholder="0" oninput="calcLeaderStats()" />
        </div>
        <div>
          <label style="font-size:0.75rem; font-weight:bold;">الملازم التالفة:</label>
          <input type="number" id="ldWaste" placeholder="0" oninput="calcLeaderStats()" />
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; background:#f1f5f9; padding:8px; border-radius:8px; text-align:center; margin-top:6px; color:#0f172a;">
        <div><small>الإجمالي</small><br><b id="ldTotal">0</b></div>
        <div><small>السليم</small><br><b id="ldGood" style="color:#15803d;">0</b></div>
        <div><small>نسبة التلف</small><br><b id="ldWastePct" style="color:#15803d;">0%</b></div>
      </div>

      <input type="text" id="ldSigInfo" placeholder="رقم الملزمة / الإصدار..." style="margin-top:8px;" />
      <textarea id="ldIssue" rows="2" placeholder="المشاكل الفنية أو الأعطال أثناء التشغيل..."></textarea>
      <select id="ldIssueStatus">
        <option value="تشغيل طبيعي بدون أعطال ✅">تشغيل طبيعي بدون أعطال ✅</option>
        <option value="تم حل المشكلة بواسطة قائد الآلة 🛠️">تم حل المشكلة بواسطة قائد الآلة 🛠️</option>
        <option value="تم التصعيد للمسؤول والصيانة 🚨">تم التصعيد للمسؤول والصيانة 🚨</option>
      </select>

      <button type="button" class="submit-btn" style="background:#15803d; margin-top:8px;" onclick="saveLeaderProductionReport()">
        💾 إضافة تقرير الإنتاج إلى قاعدة الآلة وإرساله للمسؤول
      </button>
    </div>

    <!-- 3. طلبات الورق لوحدة التغذية (الأصلي) -->
    <div class="item-card" style="border-right:4px solid #0284c7; margin-bottom:10px;">
      <strong style="color:#0284c7; font-size:0.95rem;">3️⃣ طلب ورق / بكرات من وحدة التغذية</strong>
      <select id="ldrMachine" style="margin-top:8px;">
        <option value="آلة كومباكتا 1">آلة كومباكتا 1</option>
        <option value="آلة كومباكتا 2">آلة كومباكتا 2</option>
        <option value="آلة الروتمان">آلة الروتمان</option>
      </select>
      <input type="text" id="ldrPaper" placeholder="نوع الورق / المقاس المطلوب..." />
      <input type="text" id="ldrQty" placeholder="الكمية أو عدد البكرات..." />
      <textarea id="ldrNote" rows="2" placeholder="ملاحظات إضافية لوحدة التغذية..."></textarea>
      <button type="button" class="submit-btn" onclick="sendToFeeder()">📤 إرسال الطلب إلى وحدة التغذية</button>
      <div style="font-weight:700; font-size:0.8rem; margin:8px 0;">الطلبات المرسلة لوحدة التغذية:</div>
      ${orders.map(o => `
        <div class="item-card" style="border-right:4px solid ${o.done ? '#15803d' : '#1e3a8a'};">
          <div style="display:flex;justify-content:space-between;"><strong>${o.machine}</strong><small>${o.done ? 'تم التجهيز ✅' : 'بانتظار التغذية ⏳'}</small></div>
          <div>الورق: <b>${o.paper}</b> | الكمية: <b>${o.qty}</b></div>
          ${o.note ? `<div>ملاحظة: ${o.note}</div>` : ""}
          <small style="color:var(--muted);">${o.date}</small>
        </div>`).join("") || `<div class="item-card">لا توجد طلبات مرسلة حالياً.</div>`}
    </div>
  `;

  loadLeaderCrew();
}

function loadLeaderCrew() {
  const mEl = document.getElementById("ldMachine");
  const sEl = document.getElementById("ldShift");
  const listBox = document.getElementById("ldCrewList");
  if (!mEl || !sEl || !listBox) return;

  const m = mEl.value;
  const s = sEl.value;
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
        crew.push({ uid, name: emp.name, comp: emp.comp, role: r.title });
      });
    });
  }

  if (crew.length === 0) {
    listBox.innerHTML = `<div style="color:#b91c1c; font-size:0.82rem; padding:6px;">⚠️ لا يوجد موظفون مجدولون لهذه الآلة وهذه الوردية في الجدول بعد.</div>`;
    return;
  }

  listBox.innerHTML = crew.map((emp, i) => {
    const isPresent = leaderAttendance[emp.uid];
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 8px; border-bottom:1px solid #cbd5e1; background:#f8fafc; border-radius:6px; margin-bottom:4px; color:#0f172a;">
        <div>
          <span style="font-weight:bold; font-size:0.84rem;">${i + 1}. ${emp.name}</span>
          <small style="color:#475569;">(${emp.comp}) - ${emp.role}</small>
        </div>
        <button type="button" onclick="toggleLeaderEmp('${emp.uid}')"
          style="border:none; border-radius:6px; padding:5px 10px; font-weight:bold; cursor:pointer; font-size:0.78rem;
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
  const roles = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders))
    ? roleHeaders
    : [
        { key: "op1", title: "مشغل آلة أول" },
        { key: "asst", title: "مساعد فني" },
        { key: "daily", title: "عامل يومي" },
        { key: "sticker", title: "عامل ستيكر" }
      ];

  let present = [];
  let absent = [];
  if (typeof appState !== "undefined" && appState.schedule) {
    roles.forEach(r => {
      const emps = appState.schedule[`m${m}_s${s}_${r.key}`] || [];
      emps.forEach((emp, idx) => {
        const uid = `m${m}_s${s}_${r.key}_${idx}`;
        const isPresent = leaderAttendance[uid] !== false;
        if (isPresent) present.push(emp.name);
        else absent.push(emp.name);
      });
    });
  }
  return {
    presentCount: present.length,
    absentCount: absent.length,
    text: `الحضور (${present.length}): ${present.join("، ") || "لا أحد"} | الغياب (${absent.length}): ${absent.join("، ") || "لا يوجد"}`
  };
}

async function sendLeaderAttendance() {
  const m = document.getElementById("ldMachine").value;
  const s = document.getElementById("ldShift").value;
  const shiftNames = ["الصباح", "مساء", "الليل"];
  const machines = (typeof machineNames !== "undefined" && Array.isArray(machineNames))
    ? machineNames
    : ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];

  const att = getAttendanceSummaryText(m, s);
  if (typeof appState === "undefined") return alert("قاعدة البيانات غير جاهزة");
  if (!Array.isArray(appState.reports)) appState.reports = [];

  appState.reports.unshift({
    machine: `📋 تحضير طاقم: ${machines[m]} - ${shiftNames[s]}`,
    date: new Date().toLocaleString("ar-SA"),
    done: att.text,
