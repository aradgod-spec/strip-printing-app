const SB_URL = "https://bqaubiuuhvcofusmjzrw.supabase.co";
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

let appState = {
  pin: "1234",
  color: "#1e3a8a",
  shiftTimes: ["06:00 إلى 14:00 (8 ساعات)", "14:00 إلى 22:00 (8 ساعات)", "22:00 إلى 06:00 (8 ساعات)", "الإجازات"],
  schedule: {}, staffPool: [], reports: [], decisions: [], customIcons: []
};

let currentMachine = 0, currentShift = 0, isAdmin = false, assignKey = "";

async function syncFromCloud(manual = false) {
  // 1. تحميل البيانات المحفوظة محلياً فوراً لكي لا تظهر الصفحة فارغة أبداً
  const cached = localStorage.getItem("print_app_cache");
  if (cached) {
    try {
      appState = { ...appState, ...JSON.parse(cached) };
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
  localStorage.setItem("print_app_cache", JSON.stringify(appState));
  document.getElementById("syncLabel").innerText = "جاري الحفظ في السحابة...";
  try {
    await fetch(`${SB_URL}/rest/v1/print_app_store`, {
      method: "POST",
      headers: { "apikey": SB_KEY, "Authorization": `Bearer ${SB_KEY}`, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({ id: "main_state", data: appState })
    });
    document.getElementById("syncLabel").innerText = "تم الحفظ والمزامنة للجميع ✅";
  } catch (e) { document.getElementById("syncLabel").innerText = "تعذر الحفظ السحابي"; }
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

  const shiftLabels = [
    { ar: "الصباح", en: "MORNING", time: "06:00 – 14:00" },
    { ar: "المساء", en: "EVENING", time: "14:00 – 22:00" },
    { ar: "الليل", en: "NIGHT", time: "22:00 – 06:00" },
    { ar: "الإجازات", en: "VACATIONS", time: "" }
  ];

  const today = new Intl.DateTimeFormat("ar-SA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  const cardsHtml = shiftLabels.map((shift, shiftIndex) => {
    const rolesHtml = roleHeaders.map(role => {
      const key = `m${currentMachine}_s${shiftIndex}_${role.key}`;
      const list = appState.schedule[key] || [];
      if (list.length === 0) return "";

      let badgeClass = "sv-role-default";
      if (role.key === "op_first") badgeClass = "sv-role-green";
      else if (role.key === "supervisor") badgeClass = "sv-role-blue";

      const employeesHtml = list.map(emp => `
        <div class="sv-person-row">
          <span class="sv-person-name">${emp.name}</span>
          <span class="sv-person-comp">${emp.comp || "—"}</span>
        </div>`).join("");

      return `
        <div class="sv-role-group">
          <div class="sv-role-bar ${badgeClass}">
            <span>${role.title}</span>
            <small>${role.en}</small>
          </div>
          ${employeesHtml}
        </div>`;
    }).join("");

    return `
      <div class="sv-shift-card">
        <div class="sv-shift-head">
          <span class="sv-shift-name">${shift.ar} <small>(${shift.en})</small></span>
          <span class="sv-shift-time">${shift.time || "إجازة"}</span>
        </div>
        <div class="sv-shift-body">
          ${rolesHtml || '<div class="sv-empty">لا يوجد موظفون مسجلون في هذه الوردية</div>'}
        </div>
      </div>`;
  }).join("");

  document.getElementById("rolesContainer").innerHTML = `
    <div class="sv-wrapper">
      <div class="sv-doc-header">
        <b>مجمع الملك فهد لطباعة المصحف الشريف</b>
        <span>الدوام الأسبوعي لقسم الطباعة الشريطية • THE WEEKLY SHIFT FOR WEB</span>
      </div>
      <div class="sv-meta-bar">
        <span class="sv-machine-badge">الآلة: ${machineNames[currentMachine]}</span>
        <span class="sv-date-text">التاريخ: ${today}</span>
      </div>
      <div class="sv-grid">
        ${cardsHtml}
      </div>
      <div class="sv-doc-footer">
        <span>— توقيع: رئيس قسم الطباعة الشريطية</span>
        <span>WEB Section Manager —</span>
      </div>
    </div>`;
}
 
function selectMachine(i) { currentMachine = i; renderTable(); }
function selectShift(i) { currentShift = i; renderTable(); }
function nextMachine() { currentMachine = (currentMachine + 1) % 3; renderTable(); }
function prevMachine() { currentMachine = (currentMachine + 2) % 3; renderTable(); }
function openView(id) { document.getElementById("homeView").style.display = "none"; document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active")); document.getElementById(id).classList.add("active"); }
function goHome() { document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active")); document.getElementById("homeView").style.display = "block"; }
