const SB_URL = "https://" + "bqaubiuuhvcofusmjzrw.supabase.co";
const SB_KEY = "sb_publishable_E7CjuvdvMNf54PjyuolviA_gYVpmB5O";

const machineNames = ["آلة كومباكتا 1", "آلة كومباكتا 2", "آلة الروتمان"];
const roleHeaders = [
  { key: "op_first", title: "مشغل آلة أول", en: "Operators first" },
  { key: "op_machine", title: "مشغل آلة", en: "Operators Machine" },
  { key: "tech_assist", title: "مساعد فني", en: "Assistant Technician" },
  { key: "sticker", title: "عامل ستيكر", en: "Receivers" },
  { key: "supervisor", title: "المسؤول", en: "Shift Supervisor" },
  { key: "daily", title: "عامل يومي", en: "Daily Work" }
];

// قائمة الألوان الخفيفة الهادئة لورقة الجدول
const sheetColorOptions = [
  { id: "white", name: "أبيض ناصع", bg: "#ffffff", border: "#cbd5e1" },
  { id: "blue", name: "أزرق فاتح", bg: "#eaf4ff", border: "#93c5fd" },
  { id: "green", name: "أخضر فاتح", bg: "#eafaf1", border: "#86efac" },
  { id: "beige", name: "بيج فاتح", bg: "#fbf5ea", border: "#fcd34d" },
  { id: "red", name: "أحمر فاتح خفيف", bg: "#fff0f1", border: "#fda4af" }
];

let appState = {
  color: "#1e3a8a",
  sheetColors: { m0: "#ffffff", m1: "#ffffff", m2: "#ffffff" },
  shiftTimes: ["06:00 إلى 14:00 (8 ساعات)", "14:00 إلى 22:00 (8 ساعات)", "22:00 إلى 06:00 (8 ساعات)", "الإجازات"],
  schedule: {}, staffPool: [], reports: [], decisions: [], customIcons: [], maintenanceJobSheets: [],
  productionDeptInbox: [], activityLogs: []
};

let currentMachine = 0, currentShift = 0, isAdmin = false, assignKey = "";

window.getLocalDateKey = function (date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

async function syncFromCloud(manual = false) {
  const cached = localStorage.getItem("print_app_cache");
  if (cached) {
    try {
      appState = { ...appState, ...JSON.parse(cached) };
      if (!appState.sheetColors) appState.sheetColors = { m0: "#ffffff", m1: "#ffffff", m2: "#ffffff" };
      applyAllUI();
    } catch (err) {}
  }

  document.getElementById("syncLabel").innerText = "جاري المزامنة...";
  try {
    const res = await fetch(`${SB_URL}/rest/v1/print_app_store?id=eq.main_state`, {
      headers: { "apikey": SB_KEY, "Authorization": `Bearer ${SB_KEY}` }
    });
    if (!res.ok) throw new Error("فشل الاتصال بالسحابة");
    const rows = await res.json();
    if (rows && rows.length > 0 && rows[0].data) {
      appState = { ...appState, ...rows[0].data };
      if (!appState.sheetColors) appState.sheetColors = { m0: "#ffffff", m1: "#ffffff", m2: "#ffffff" };
      localStorage.setItem("print_app_cache", JSON.stringify(appState));
      applyAllUI();
    }
    document.getElementById("syncLabel").innerText = "متصل بالسحابة ✅";
  } catch (e) {
    document.getElementById("syncLabel").innerText = "محفوظ في ذاكرة الجهاز 📱";
  }
  if (manual) alert("تم تحديث البيانات بنجاح");
}

async function saveToCloud() {
  const syncLabel = document.getElementById("syncLabel");
  let localSaved = true;
  try {
    localStorage.setItem("print_app_cache", JSON.stringify(appState));
  } catch (e) {
    localSaved = false;
    console.error("تعذر حفظ نسخة الجهاز", e);
  }
  if (syncLabel) syncLabel.innerText = "جاري الحفظ في السحابة...";
  try {
    const res = await fetch(`${SB_URL}/rest/v1/print_app_store`, {
      method: "POST",
      headers: { "apikey": SB_KEY, "Authorization": `Bearer ${SB_KEY}`, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({ id: "main_state", data: appState })
    });
    if (!res.ok) throw new Error(`تعذر الحفظ السحابي (HTTP ${res.status})`);
    if (syncLabel) syncLabel.innerText = localSaved
      ? "تم الحفظ والمزامنة للجميع ✅"
      : "تم الحفظ سحابياً، لكن تعذر حفظ نسخة الجهاز";
    return true;
  } catch (e) {
    console.error("تعذر الحفظ السحابي", e);
    if (syncLabel) syncLabel.innerText = localSaved
      ? "تعذر الحفظ السحابي — النسخة محفوظة على هذا الجهاز"
      : "تعذر الحفظ على الجهاز وفي السحابة";
    return false;
  }
}

function renderTable() {
  document.getElementById("currentMachineName").innerText = machineNames[currentMachine];
  document.getElementById("shiftTimeDisplay").innerText = appState.shiftTimes[currentShift];
  for (let i = 0; i < 3; i++) {
    const mTab = document.getElementById(`tab-${i}`);
    const sTab = document.getElementById(`shift-${i}`);
    if (mTab) mTab.classList.toggle("active", i === currentMachine);
    if (sTab) sTab.classList.toggle("active", i === currentShift);
  }

  // تحديد لون خلفية الورقة المعتمد لهذه الآلة من المسؤول
  const sheetBg = (appState.sheetColors && appState.sheetColors[`m${currentMachine}`]) || "#ffffff";

  const shiftLabels = [
    { ar: "الصباح", en: "MORNING", time: "06:00 – 14:00" },
    { ar: "المساء", en: "EVENING", time: "14:00 – 22:00" },
    { ar: "الليل", en: "NIGHT", time: "22:00 – 06:00" },
    { ar: "الإجازات", en: "VACATIONS", time: "إجازة" }
  ];

  const today = new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  const rowsHtml = roleHeaders.map(role => {
    let roleBgClass = "fp-role-default";
    if (role.key === "op_first") roleBgClass = "fp-role-green";
    else if (role.key === "supervisor") roleBgClass = "fp-role-blue";

    const cellsHtml = shiftLabels.map((_, shiftIndex) => {
      const key = `m${currentMachine}_s${shiftIndex}_${role.key}`;
      const list = appState.schedule[key] || [];
      if (list.length === 0) {
        return `<td class="fp-td"><div class="fp-emp fp-empty"><span>—</span><span class="fp-comp">—</span></div></td>`;
      }
      const emps = list.map(emp => `
        <div class="fp-emp">
          <span class="fp-name">${emp.name}</span>
          <span class="fp-comp">${emp.comp || "—"}</span>
        </div>`).join("");
      return `<td class="fp-td">${emps}</td>`;
    }).join("");

    return `
      <tr class="fp-role-row ${roleBgClass}">
        <td colspan="4" class="fp-role-banner">
          <div class="fp-role-flex">
            <span>${role.title}</span>
            <small>${role.en}</small>
          </div>
        </td>
      </tr>
      <tr class="fp-data-row">
        ${cellsHtml}
      </tr>`;
  }).join("");

  // عرض الورقة باللون المعتمد ومقفلة تماماً ضد التعديل في الصفحة الرئيسية
  document.getElementById("rolesContainer").innerHTML = `
         <style>
      #rolesContainer .fp-sheet,
      #rolesContainer .fp-table,
      #rolesContainer .fp-th,
      #rolesContainer .fp-td,
      #rolesContainer .fp-emp,
      #rolesContainer .fp-role-row,
      #rolesContainer .fp-role-banner {
        background-color: ${sheetBg} !important;
        background: ${sheetBg} !important;
      }
      #rolesContainer .fp-table {
        border-collapse: collapse !important;
        border: 2px solid #000000 !important;
      }
      #rolesContainer .fp-th,
      #rolesContainer .fp-td,
      #rolesContainer .fp-role-banner {
        border: 1.5px solid #000000 !important;
      }
      #rolesContainer .fp-emp {
        border-bottom: 1.2px solid #000000 !important;
        padding-top: 6px !important;
        padding-bottom: 6px !important;
      }
      #rolesContainer .fp-emp:last-child {
        border-bottom: none !important;
      }
      #rolesContainer .fp-comp {
        background-color: rgba(255, 255, 255, 0.7) !important;
        border: 1.2px solid #000000 !important;
        color: #000000 !important;
        font-weight: bold !important;
      }
    </style>
 
    <div class="fp-sheet-scroll">
      <div class="fp-sheet" contenteditable="false" style="background-color: ${sheetBg} !important; color: #0f172a !important; user-select: none; -webkit-user-select: none; transition: background-color 0.3s ease;">
        <div class="fp-header">
          <b>مجمع الملك فهد لطباعة المصحف الشريف</b>
          <span>الدوام الأسبوعي لقسم الطباعة الشريطية • THE WEEKLY SHIFT FOR WEB</span>
        </div>
        <div class="fp-meta">
          <span class="fp-machine">الآلة: ${machineNames[currentMachine]}</span>
          <span class="fp-date">التاريخ: ${today} 🔒</span>
        </div>
        <table class="fp-table" style="background-color: transparent !important;">
          <thead>
            <tr>
              ${shiftLabels.map(s => `
                <th class="fp-th">
                  <b>${s.ar}</b>
                  <small>${s.time}</small>
                  <small>${s.en}</small>
                </th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <div class="fp-footer">
          <span>— توقيع: رئيس قسم الطباعة الشريطية (معتمد ومقفل 🔒)</span>
          <span>WEB Section Manager —</span>
        </div>
      </div>
    </div>`;
}

function selectMachine(i) { currentMachine = i; renderTable(); }
function selectShift(i) { currentShift = i; renderTable(); }
function nextMachine() { currentMachine = (currentMachine + 1) % 3; renderTable(); }
function prevMachine() { currentMachine = (currentMachine + 2) % 3; renderTable(); }
function openView(id) {
  document.getElementById("homeView").style.display = "none";
  document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "maintView" && typeof renderMaint === "function") renderMaint();
  if (id === "leaderView" && typeof renderLeader === "function") renderLeader();
  if (id === "feederView" && typeof renderFeeder === "function") renderFeeder();
}
function goHome() { document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active")); document.getElementById("homeView").style.display = "block"; }
