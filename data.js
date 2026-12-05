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
  shiftTimes: ["06:00 إلى 14:00 (8 ساعات)", "14:00 إلى 22:00 (8 ساعات)", "22:00 إلى 06:00 (8 ساعات)"],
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
    document.getElementById(`tab-${i}`).classList.toggle("active", i === currentMachine);
    document.getElementById(`shift-${i}`).classList.toggle("active", i === currentShift);
  }
  document.getElementById("rolesContainer").innerHTML = roleHeaders.map(r => {
    const key = `m${currentMachine}_s${currentShift}_${r.key}`;
    const list = appState.schedule[key] || [];
    const rowsHtml = list.length === 0
      ? `<div class="slot-row"><span class="empty-name">— بدون اسم —</span><span class="comp-num">رقم الكمبيوتر</span></div>`
      : list.map((emp, idx) => `<div class="slot-row"><span><strong>${emp.name}</strong></span><div><span class="comp-num">${emp.comp || "—"}</span>${isAdmin ? `<button class="del-btn" onclick="removeAssigned('${key}', ${idx})">✕</button>` : ""}</div></div>`).join("");
    return `<div class="role-section"><div class="role-header"><span>${r.title} <small style="font-weight:400;">(${r.en})</small></span>${isAdmin ? `<button class="sm-btn" style="background:var(--green);" onclick="openAssign('${r.key}', '${r.title}')">+ تعيين</button>` : ""}</div>${rowsHtml}</div>`;
  }).join("");
}

function selectMachine(i) { currentMachine = i; renderTable(); }
function selectShift(i) { currentShift = i; renderTable(); }
function nextMachine() { currentMachine = (currentMachine + 1) % 3; renderTable(); }
function prevMachine() { currentMachine = (currentMachine + 2) % 3; renderTable(); }
function openView(id) { document.getElementById("homeView").style.display = "none"; document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active")); document.getElementById(id).classList.add("active"); }
function goHome() { document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active")); document.getElementById("homeView").style.display = "block"; }

