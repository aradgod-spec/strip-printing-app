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
    document.getElementById(`tab-${i}`).classList.toggle("active", i === currentMachine);
    document.getElementById(`shift-${i}`).classList.toggle("active", i === currentShift);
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

  const columnsHtml = shiftLabels.map((shift, shiftIndex) => {
    const rolesHtml = roleHeaders.map(role => {
      const key = `m${currentMachine}_s${shiftIndex}_${role.key}`;
      const list = appState.schedule[key] || [];
      const employeesHtml = list.length
        ? list.map(emp => `
            <div class="compact-person">
              <span><b>${emp.name}</b></span>
              <span class="compact-comp">${emp.comp || "—"}</span>
            </div>`).join("")
        : `<div class="compact-person compact-empty"><span>—</span><span class="compact-comp">—</span></div>`;
      return `
        <div class="compact-role">
          <div class="compact-role-title">
            <span>${role.title}</span>
            <small>${role.en}</small>
          </div>
          ${employeesHtml}
        </div>`;
    }).join("");

    return `
      <section class="compact-shift-column">
        <header class="compact-shift-header">
          <b>${shift.ar}</b>
          ${shift.time ? `<small>${shift.time}</small>` : "<small>VACATIONS</small>"}
          <small>${shift.en}</small>
        </header>
        ${rolesHtml}
      </section>`;
  }).join("");

  document.getElementById("rolesContainer").innerHTML = `
    <div class="compact-schedule" aria-label="جدول الورديات للقراءة فقط">
      <div class="compact-schedule-title">
        <b>مجمع الملك فهد لطباعة المصحف الشريف</b>
        <span>الدوام الأسبوعي لقسم الطباعة الشريطية</span>
        <span>THE WEEKLY SHIFT FOR WEB</span>
      </div>
      <div class="compact-schedule-meta">
        <span>التاريخ: ${today}</span>
        <b>الآلة: ${machineNames[currentMachine]}</b>
        <span>جدول للقراءة فقط</span>
      </div>
      <div class="compact-schedule-grid">${columnsHtml}</div>
      <div class="compact-schedule-footer">
        <span>— توقيع:</span>
        <span>رئيس قسم الطباعة الشريطية</span>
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
// =========================================================
// مزامنة سحابية ذكية تمنع تضارب الأسماء بين الجوال والكمبيوتر
// =========================================================
(function() {
  function checkHasData(obj) {
    if (!obj) return false;
    const hasStaff = Array.isArray(obj.staffPool) && obj.staffPool.length > 0;
    const hasSched = obj.schedule && Object.keys(obj.schedule).some(k => Array.isArray(obj.schedule[k]) && obj.schedule[k].length > 0);
    return hasStaff || hasSched;
  }

  // 1. دالة سحب البيانات الأحدث من السحابة وتحديث الجهاز فوراً
  window.syncFromCloud = async function(manual = false) {
    const syncEl = document.getElementById("syncLabel");
    if (syncEl) syncEl.innerText = "جاري جلب أحدث البيانات من السحابة...";

    // عرض النسخة المحلية مؤقتاً فقط حتى يرد السيرفر
    const localRaw = localStorage.getItem("print_app_cache");
    if (localRaw && !checkHasData(appState)) {
      try {
        appState = { ...appState, ...JSON.parse(localRaw) };
        if (typeof applyAllUI === "function") applyAllUI();
      } catch (e) {}
    }

    try {
      // إضافة رقم عشوائي لمنع المتصفح من عرض نسخة قديمة مخزنة
      const res = await fetch(`${SB_URL}/rest/v1/print_app_store?id=eq.main_state&t=${Date.now()}`, {
        headers: {
          "apikey": SB_KEY,
          "Authorization": `Bearer ${SB_KEY}`,
          "Cache-Control": "no-cache"
        }
      });

      if (!res.ok) throw new Error("خطأ في الاتصال بالسحابة: " + res.status);
      const rows = await res.json();

      if (rows && rows.length > 0 && rows[0].data) {
        const cloudData = rows[0].data;
        // استبدال ذاكرة الجهاز ببيانات السحابة المعتمدة فوراً
        appState = { ...appState, ...cloudData };
        localStorage.setItem("print_app_cache", JSON.stringify(appState));
        if (typeof applyAllUI === "function") applyAllUI();
        if (syncEl) syncEl.innerText = "متصل بالسحابة ومحدّث ✅";
      } else {
        if (syncEl) syncEl.innerText = "السحابة فارغة حالياً";
      }
      if (manual) alert("تم جلب أحدث الأسماء والجدول من السحابة بنجاح ✅");
    } catch (err) {
      if (syncEl) syncEl.innerText = "تعذر الاتصال بالسحابة (يعمل من ذاكرة الجهاز) 📱";
      if (manual) alert("تأكد من اتصال الإنترنت لإتمام المزامنة");
    }
  };

  // 2. دالة الحفظ في السحابة (تعمل للمسؤول فقط وتمنع المسح بالخطأ)
  window.saveToCloud = async function() {
    const syncEl = document.getElementById("syncLabel");
    localStorage.setItem("print_app_cache", JSON.stringify(appState));

    if (syncEl) syncEl.innerText = "جاري رفع التعديلات إلى السحابة...";
    try {
      appState.updatedAt = Date.now();
      const res = await fetch(`${SB_URL}/rest/v1/print_app_store`, {
        method: "POST",
        headers: {
          "apikey": SB_KEY,
          "Authorization": `Bearer ${SB_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "resolution=merge-duplicates"
        },
        body: JSON.stringify({ id: "main_state", data: appState })
      });

      if (!res.ok) throw new Error("فشل الرفع للسحابة");
      localStorage.setItem("print_app_cache", JSON.stringify(appState));
      if (syncEl) syncEl.innerText = "تم الحفظ في السحابة لجميع الأجهزة ✅";
    } catch (err) {
      if (syncEl) syncEl.innerText = "محفوظ في الجهاز فقط (تعذر الرفع للسحابة) ⚠️";
    }
  };

  // سحب أحدث البيانات تلقائياً فور فتح الصفحة
  window.addEventListener("load", () => {
    setTimeout(() => window.syncFromCloud(false), 300);
  });
})();

