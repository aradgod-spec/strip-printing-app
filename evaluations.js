// ==========================================
// ملف التقييمات المستقل (evaluations.js)
// ==========================================

function initEvaluationsState() {
  if (!appState.evaluations) {
    appState.evaluations = {};
  }
}

// 1. فتح نافذة التقييمات للمسؤول فقط
function openManagerEvaluations() {
  if (!isAdmin) {
    alert("⛔ عذراً، هذه الصفحة مخصصة للمسؤول فقط.");
    return;
  }
  initEvaluationsState();
  renderEvaluationsModal("admin");
}

// 2. فتح نافذة التقييم للموظف (يرى تقييمه الخاص فقط)
function openEmployeeEvaluation(empId, empPin) {
  initEvaluationsState();
  const allEmployees = getAllUniqueEmployees();
  const emp = allEmployees.find(function (e) {
    return String(e.id || e.comp) === String(empId) && String(e.pin || "1234") === String(empPin);
  });

  if (!emp) {
    alert("❌ رقم الموظف أو الرقم السري غير صحيح.");
    return;
  }
  renderEvaluationsModal("employee", emp);
}

// جلب قائمة الموظفين بدون تكرار من staffPool والجدول
function getAllUniqueEmployees() {
  const map = new Map();
  (appState.staffPool || []).forEach(function (e) {
    const uid = e.id || e.comp || e.name;
    if (uid) map.set(String(uid), e);
  });
  Object.values(appState.schedule || {}).forEach(function (list) {
    (list || []).forEach(function (e) {
      const uid = e.id || e.comp || e.name;
      if (uid && !map.has(String(uid))) map.set(String(uid), e);
    });
  });
  return Array.from(map.values());
}

// 3. بناء الواجهة المنبثقة (Modal)
function renderEvaluationsModal(mode, currentEmp) {
  let modal = document.getElementById("evalSystemModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "evalSystemModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:inherit;";
    document.body.appendChild(modal);
  }

  if (mode === "admin") {
    const employees = getAllUniqueEmployees();
    const optionsHtml = employees
      .map(function (e) {
        const uid = e.id || e.comp || e.name;
        return '<option value="' + uid + '">' + e.name + " (" + uid + ")</option>";
      })
      .join("");

    modal.innerHTML =
      '<div style="background:#fff;color:#111;width:100%;max-width:650px;max-height:90vh;overflow-y:auto;border-radius:14px;padding:18px;box-shadow:0 10px 30px rgba(0,0,0,0.3);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:10px;margin-bottom:14px;">' +
      '<h3 style="margin:0;color:#1e3a8a;">📊 إدارة التقييمات الشهرية والسنوية</h3>' +
      '<button onclick="closeEvalModal()" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;">إغلاق ✖</button>' +
      "</div>" +
      '<div style="margin-bottom:12px;">' +
      '<label style="font-weight:bold;display:block;margin-bottom:6px;">اختر الموظف:</label>' +
      '<select id="evalEmpSelect" onchange="loadEmpEvalForm()" style="width:100%;padding:10px;border-radius:8px;border:1px solid #ccc;font-size:15px;">' +
      (optionsHtml || '<option value="">لا يوجد موظفون مسجلون بعد</option>') +
      "</select>" +
      "</div>" +
      '<div id="evalFormContainer"></div>' +
      "</div>";

    modal.style.display = "flex";
    if (employees.length > 0) loadEmpEvalForm();
  } else if (mode === "employee" && currentEmp) {
    const uid = String(currentEmp.id || currentEmp.comp || currentEmp.name);
    const record = appState.evaluations[uid];

    if (!record || !record.sent) {
      modal.innerHTML =
        '<div style="background:#fff;color:#111;width:100%;max-width:450px;border-radius:14px;padding:20px;text-align:center;">' +
        "<h3>مرحباً " + currentEmp.name + "</h3>" +
        '<p style="color:#666;">لم يتم إرسال تقييمك من قبل المسؤول حتى الآن.</p>' +
        '<button onclick="closeEvalModal()" style="background:#1e3a8a;color:#fff;border:none;border-radius:8px;padding:8px 20px;cursor:pointer;">حسناً</button>' +
        "</div>";
      modal.style.display = "flex";
      return;
    }

    const stats = calculateAnnualStats(record);
    const monthsNames = [
      "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
      "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ];
    const monthsGrid = monthsNames
      .map(function (mName, idx) {
        const val =
          record.months[idx] !== "" && record.months[idx] !== null
            ? record.months[idx] + "%"
            : "—";
        return (
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center;">' +
          '<div style="font-size:12px;color:#64748b;">' + mName + "</div>" +
          '<div style="font-weight:bold;font-size:16px;color:#0f172a;">' + val + "</div>" +
          "</div>"
        );
      })
      .join("");

    modal.innerHTML =
      '<div style="background:#fff;color:#111;width:100%;max-width:550px;max-height:90vh;overflow-y:auto;border-radius:14px;padding:18px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:10px;margin-bottom:14px;">' +
      '<h3 style="margin:0;color:#1e3a8a;">⭐ بطاقة التقييم الخاصة بك</h3>' +
      '<button onclick="closeEvalModal()" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;">إغلاق ✖</button>' +
      "</div>" +
      '<p style="margin:0 0 12px;font-weight:bold;">الموظف: ' + currentEmp.name + "</p>" +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px;text-align:center;">' +
      '<div style="background:#eff6ff;padding:10px;border-radius:10px;border:1px solid #bfdbfe;">' +
      "<small>تقييم المسؤول (50%)</small>" +
      '<div style="font-size:18px;font-weight:bold;color:#1d4ed8;">' + stats.managerShare + " / 50</div>" +
      "</div>" +
      '<div style="background:#f0fdf4;padding:10px;border-radius:10px;border:1px solid #bbf7d0;">' +
      "<small>الموارد البشرية (50%)</small>" +
      '<div style="font-size:18px;font-weight:bold;color:#15803d;">' + stats.hrShare + " / 50</div>" +
      "</div>" +
      '<div style="background:#fefce8;padding:10px;border-radius:10px;border:1px solid #fef08a;">' +
      "<small>الملخص السنوي</small>" +
      '<div style="font-size:18px;font-weight:bold;color:#a16207;">' + stats.totalAnnual + "%</div>" +
      "</div>" +
      "</div>" +
      '<h4 style="margin:0 0 8px;">تفاصيل الـ 12 شهراً:</h4>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">' +
      monthsGrid +
      "</div>" +
      "</div>";

    modal.style.display = "flex";
  }
}

// تحميل نموذج إدخال الدرجات للمسؤول
function loadEmpEvalForm() {
  const uid = document.getElementById("evalEmpSelect").value;
  if (!uid) return;
  const record = appState.evaluations[uid] || {
    year: 2026,
    months: Array(12).fill(""),
    hrScore: "",
    sent: false
  };
  const monthsNames = [
    "شهر 1", "شهر 2", "شهر 3", "شهر 4", "شهر 5", "شهر 6",
    "شهر 7", "شهر 8", "شهر 9", "شهر 10", "شهر 11", "شهر 12"
  ];

  const inputsHtml = monthsNames
    .map(function (m, i) {
      const val = record.months[i] !== undefined && record.months[i] !== null ? record.months[i] : "";
      return (
        "<div>" +
        '<label style="font-size:12px;display:block;">' + m + " (من 100)</label>" +
        '<input type="number" min="0" max="100" id="eval_m_' + i + '" value="' + val + '" oninput="updateLiveEvalPreview()" style="width:100%;padding:6px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;">' +
        "</div>"
      );
    })
    .join("");

  const hrVal = record.hrScore !== undefined && record.hrScore !== null ? record.hrScore : "";

  document.getElementById("evalFormContainer").innerHTML =
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;">' +
    inputsHtml +
    "</div>" +
    '<div style="background:#f8fafc;padding:12px;border-radius:10px;border:1px solid #e2e8f0;margin-bottom:14px;">' +
    '<label style="font-weight:bold;display:block;margin-bottom:6px;">درجة الموارد البشرية السنوية (من 50%):</label>' +
    '<input type="number" min="0" max="50" step="0.5" id="eval_hr" value="' + hrVal + '" oninput="updateLiveEvalPreview()" placeholder="أدخل درجة الموارد البشرية (0 - 50)" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;">' +
    '<div id="evalLiveSummary" style="margin-top:10px;font-weight:bold;color:#1e3a8a;"></div>' +
    "</div>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<button onclick="saveSingleEvaluation(true)" style="flex:1;background:#16a34a;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:bold;cursor:pointer;">💾 حفظ وإرسال للموظف فوراً</button>' +
    '<button onclick="sendAllEvaluationsNow()" style="background:#1e3a8a;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:bold;cursor:pointer;">📢 إرسال التقييمات لجميع الموظفين</button>' +
    "</div>";

  updateLiveEvalPreview();
}

// حساب النسب (50% مسؤول + 50% موارد بشرية)
function calculateAnnualStats(record) {
  const validMonths = (record.months || []).map(function (v) { return parseFloat(v); }).filter(function (v) { return !isNaN(v); });
  const avg100 = validMonths.length > 0 ? validMonths.reduce(function (a, b) { return a + b; }, 0) / validMonths.length : 0;
  const managerShare = +(avg100 * 0.5).toFixed(1);
  const hrVal = parseFloat(record.hrScore);
  const hrShare = !isNaN(hrVal) ? +Math.min(50, Math.max(0, hrVal)).toFixed(1) : 0;
  const totalAnnual = +(managerShare + hrShare).toFixed(1);
  return { managerShare: managerShare, hrShare: hrShare, totalAnnual: totalAnnual };
}

function updateLiveEvalPreview() {
  const months = [];
  for (let i = 0; i < 12; i++) {
    months.push(document.getElementById("eval_m_" + i).value);
  }
  const hrScore = document.getElementById("eval_hr").value;
  const stats = calculateAnnualStats({ months: months, hrScore: hrScore });

  document.getElementById("evalLiveSummary").innerText =
    "حصة المسؤول: " + stats.managerShare + " / 50  |  الموارد البشرية: " + stats.hrShare + " / 50  |  المجموع السنوي: " + stats.totalAnnual + "%";
}

// حفظ وإرسال تقييم موظف محدد
async function saveSingleEvaluation(sendNow) {
  if (sendNow === undefined) sendNow = true;
  const uid = document.getElementById("evalEmpSelect").value;
  if (!uid) return;
  const months = [];
  for (let i = 0; i < 12; i++) {
    months.push(document.getElementById("eval_m_" + i).value);
  }
  const hrScore = document.getElementById("eval_hr").value;

  appState.evaluations[uid] = {
    year: 2026,
    months: months,
    hrScore: hrScore,
    sent: sendNow
  };

  await saveToCloud();
  alert("✅ تم حفظ وإرسال تقييم الموظف بنجاح!");
}

// إرسال جماعي لكل الموظفين الذين تم إدخال درجاتهم
async function sendAllEvaluationsNow() {
  Object.keys(appState.evaluations || {}).forEach(function (uid) {
    appState.evaluations[uid].sent = true;
  });
  await saveToCloud();
  alert("✅ تم إرسال التقييمات لجميع الموظفين، وكل موظف يرى تقييمه الخاص فقط!");
}

function closeEvalModal() {
  const modal = document.getElementById("evalSystemModal");
  if (modal) modal.style.display = "none";
}
