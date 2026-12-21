// ==========================================
// ملف التقييمات المستقل (evaluations.js)
// يدعم الوضع الليلي والنهاري + شارة التنبيه الحمراء (1) + كشف المسؤول
// ==========================================

function initEvaluationsState() {
  try {
    const cached = localStorage.getItem("print_app_cache");
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.evaluations && (!appState.evaluations || Object.keys(appState.evaluations).length === 0)) {
        appState.evaluations = parsed.evaluations;
      }
    }
  } catch (e) {}

  if (!appState.evaluations) {
    appState.evaluations = {};
  }
  updateEvalNotificationBadge();
}

// التحقق من الوضع الليلي في التطبيق تلقائياً
function isAppDarkMode() {
  return (
    document.body.classList.contains("dark-mode") ||
    document.body.classList.contains("dark") ||
    document.documentElement.classList.contains("dark") ||
    localStorage.getItem("darkMode") === "true"
  );
}

// لوحة الألوان حسب الوضع (ليلي / نهاري)
function getEvalTheme() {
  const dark = isAppDarkMode();
  return dark
    ? {
        bg: "#0f172a",
        card: "#1e293b",
        border: "#334155",
        text: "#f8fafc",
        subText: "#94a3b8",
        accent: "#4ade80",
        gold: "#fbbf24",
        blueBox: "rgba(30, 58, 138, 0.35)",
        greenBox: "rgba(21, 128, 61, 0.3)",
        goldBox: "rgba(180, 83, 9, 0.3)",
        inputBg: "#0f172a"
      }
    : {
        bg: "#ffffff",
        card: "#f8fafc",
        border: "#cbd5e1",
        text: "#0f172a",
        subText: "#475569",
        accent: "#15803d",
        gold: "#b45309",
        blueBox: "#eff6ff",
        greenBox: "#f0fdf4",
        goldBox: "#fefce8",
        inputBg: "#ffffff"
      };
}

// إظهار أو إخفاء الدائرة الحمراء (1) على زر "⭐ تقييمي" للموظف
function updateEvalNotificationBadge() {
  const chips = document.querySelectorAll("#quickTopNavBar .qnav-chip");
  let myEvalBtn = null;
  chips.forEach(function (btn) {
    if (btn.textContent.indexOf("تقييمي") !== -1) myEvalBtn = btn;
  });
  if (!myEvalBtn) return;

  myEvalBtn.style.position = "relative";
  myEvalBtn.style.overflow = "visible";

  const emp = resolveCurrentEvaluationEmployee();

  let hasUnread = false;
  if (emp) {
    const uid = String(emp.id || emp.comp || emp.name);
    const rec = appState.evaluations ? appState.evaluations[uid] : null;
    if (rec && rec.sent && !rec.read) {
      hasUnread = true;
    }
  }

  let badge = document.getElementById("evalRedBadge");
  if (hasUnread) {
    if (!badge) {
      badge = document.createElement("span");
      badge.id = "evalRedBadge";
      badge.innerText = "1";
      badge.style.cssText =
        "position:absolute;top:-6px;left:-4px;background:#ef4444;color:#fff;font-size:11px;font-weight:bold;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(239,68,68,0.8);border:1.5px solid #fff;";
      myEvalBtn.appendChild(badge);
    }
  } else if (badge) {
    badge.remove();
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
function openMyPersonalEvaluation() {
  initEvaluationsState();
  let emp = resolveCurrentEvaluationEmployee();

  if (!emp) {
    const inputName = prompt("أدخل اسم الموظف أو رقمه الوظيفي:");
    if (!inputName) return;
    const inputPin = prompt("أدخل الرقم السري الخاص بالموظف:");
    if (!inputPin) return;

    emp = getAllUniqueEmployees().find(function (e) {
      const matchName = String(e.name || "").trim() === inputName.trim() || String(e.comp || "").trim() === inputName.trim();
      const matchPin = String(e.pin || "1111").trim() === inputPin.trim();
      return matchName && matchPin;
    });
  }

  if (!emp) {
    alert("❌ الاسم أو الرقم السري غير صحيح، تأكد من تسجيل الموظف في سجل الموظفين الدائم.");
    return;
  }

  // إزالة تنبيه الرسالة الجديدة (1) بعد فتح الموظف لبطاقته
  const uid = String(emp.id || emp.comp || emp.name);
  if (appState.evaluations[uid] && appState.evaluations[uid].sent && !appState.evaluations[uid].read) {
    appState.evaluations[uid].read = true;
    localStorage.setItem("print_app_cache", JSON.stringify(appState));
    if (typeof saveToCloud === "function") saveToCloud();
    updateEvalNotificationBadge();
  }

  renderEvaluationsModal("employee", emp);
}

// استخدام جلسة الدخول الحالية هو المصدر الأساسي، حتى بعد تغيير الرقم السري.
function resolveCurrentEvaluationEmployee() {
  const allEmps = getAllUniqueEmployees();
  const authenticated = window.currentEmployee || null;

  if (authenticated) {
    return allEmps.find(function (e) {
      if (authenticated.id && e.id) return String(e.id) === String(authenticated.id);
      if (authenticated.comp && e.comp) return String(e.comp).trim() === String(authenticated.comp).trim();
      return String(e.name || "").trim() === String(authenticated.name || "").trim();
    }) || authenticated;
  }

  const nameInput = document.getElementById("loginUserName");
  const pinInput = document.getElementById("loginUserPin");
  const empName = nameInput ? nameInput.value.trim() : "";
  const empPin = pinInput ? pinInput.value.trim() : "";
  if (!empName || !empPin) return null;

  return allEmps.find(function (e) {
    const matchName = String(e.name || "").trim() === empName || String(e.comp || "").trim() === empName;
    const matchPin = String(e.pin || "1111").trim() === empPin;
    return matchName && matchPin;
  }) || null;
}

// جلب قائمة الموظفين بدون تكرار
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

// حساب النسب والتقدير العام
function calculateAnnualStats(record) {
  const validMonths = (record.months || []).map(function (v) { return parseFloat(v); }).filter(function (v) { return !isNaN(v); });
  const avg100 = validMonths.length > 0 ? validMonths.reduce(function (a, b) { return a + b; }, 0) / validMonths.length : 0;
  const managerShare = +(avg100 * 0.5).toFixed(1);
  const hrVal = parseFloat(record.hrScore);
  const hrShare = !isNaN(hrVal) ? +Math.min(50, Math.max(0, hrVal)).toFixed(1) : 0;
  const totalAnnual = +(managerShare + hrShare).toFixed(1);

  let gradeLabel = "مقبول";
  if (totalAnnual >= 90) gradeLabel = "ممتاز ⭐";
  else if (totalAnnual >= 80) gradeLabel = "جيد جداً";
  else if (totalAnnual >= 70) gradeLabel = "جيد";

  return { managerShare: managerShare, hrShare: hrShare, totalAnnual: totalAnnual, gradeLabel: gradeLabel };
}

// 3. بناء الواجهة المنبثقة (Modal) بالوضعين الليلي والنهاري
function renderEvaluationsModal(mode, currentEmp) {
  const t = getEvalTheme();
  let modal = document.getElementById("evalSystemModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "evalSystemModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:inherit;";
    document.body.appendChild(modal);
  }

  if (mode === "admin") {
    const employees = getAllUniqueEmployees();
    const optionsHtml = employees
      .map(function (e) {
        const uid = e.id || e.comp || e.name;
        const hasEval = appState.evaluations[uid] ? " ✅" : "";
        return '<option value="' + uid + '">' + e.name + " (" + uid + ")" + hasEval + "</option>";
      })
      .join("");

    modal.innerHTML =
      '<div style="background:' + t.bg + ";color:" + t.text + ";border:1px solid " + t.border + ';width:100%;max-width:660px;max-height:92vh;overflow-y:auto;border-radius:16px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.45);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid ' + t.border + ';padding-bottom:12px;margin-bottom:14px;">' +
      '<div><h3 style="margin:0;color:' + t.accent + ';font-size:1.1rem;">📊 إدارة التقييمات (لوحة المسؤول)</h3><small style="color:' + t.subText + ';">قسم الطباعة الشريطية • التقييم السنوي 2026</small></div>' +
      '<button onclick="closeEvalModal()" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:bold;cursor:pointer;">إغلاق ✖</button>' +
      "</div>" +
      '<div style="display:flex;gap:8px;margin-bottom:14px;">' +
      '<button onclick="switchAdminEvalTab(\'edit\')" style="flex:1;background:#1e3a8a;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:bold;cursor:pointer;">✏️ إدخال / تعديل تقييم</button>' +
      '<button onclick="switchAdminEvalTab(\'summary\')" style="flex:1;background:#0f766e;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:bold;cursor:pointer;">📋 كشف تقييمات جميع الموظفين</button>' +
      "</div>" +
      '<div id="adminEditTab">' +
      '<div style="margin-bottom:12px;">' +
      '<label style="font-weight:bold;display:block;margin-bottom:6px;font-size:0.9rem;">اختر الموظف (✅ تعني تم حفظ تقييمه):</label>' +
      '<select id="evalEmpSelect" onchange="loadEmpEvalForm()" style="width:100%;padding:10px;border-radius:10px;border:1px solid ' + t.border + ";background:" + t.inputBg + ";color:" + t.text + ';font-size:15px;">' +
      (optionsHtml || '<option value="">لا يوجد موظفون مسجلون بعد</option>') +
      "</select>" +
      "</div>" +
      '<div id="evalFormContainer"></div>' +
      "</div>" +
      '<div id="adminSummaryTab" style="display:none;"></div>' +
      "</div>";

    modal.style.display = "flex";
    if (employees.length > 0) loadEmpEvalForm();
  } else if (mode === "employee" && currentEmp) {
    const uid = String(currentEmp.id || currentEmp.comp || currentEmp.name);
    const record = appState.evaluations[uid];

    if (!record || !record.sent) {
      modal.innerHTML =
        '<div style="background:' + t.bg + ';color:' + t.text + ';border:1px solid ' + t.border + ';width:100%;max-width:440px;border-radius:16px;padding:24px;text-align:center;">' +
        '<h3 style="margin-top:0;">مرحباً ' + currentEmp.name + '</h3>' +
        '<p style="color:' + t.subText + ';">لم يتم إرسال تقييمك من قبل المسؤول حتى الآن.</p>' +
        '<button onclick="closeEvalModal()" style="background:#1e3a8a;color:#fff;border:none;border-radius:10px;padding:10px 24px;font-weight:bold;cursor:pointer;">حسناً</button>' +
        '</div>';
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
          '<div style="background:' + t.card + ';border:1px solid ' + t.border + ';border-radius:10px;padding:10px 6px;text-align:center;">' +
          '<div style="font-size:12px;color:' + t.subText + ';margin-bottom:4px;">' + mName + ':</div>' +
          '<div style="font-weight:bold;font-size:17px;color:' + t.text + ';">' + val + '</div>' +
          '</div>'
        );
      })
      .join("");

    modal.innerHTML =
      '<div id="printableEvalCard" style="background:' + t.bg + ';color:' + t.text + ';border:1px solid ' + t.border + ';width:100%;max-width:540px;max-height:92vh;overflow-y:auto;border-radius:16px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.45);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid ' + t.border + ';padding-bottom:12px;margin-bottom:14px;">' +
      '<div><h3 style="margin:0;color:' + t.gold + ';font-size:1.15rem;">⭐ تقييمي الشخصي</h3><small style="color:' + t.subText + ';">قسم الطباعة الشريطية - التقييم السنوي 2026</small></div>' +
      '<button onclick="closeEvalModal()" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:bold;cursor:pointer;">إغلاق ✖</button>' +
      '</div>' +
      '<div style="background:' + t.card + ';border:1px solid ' + t.border + ';border-radius:12px;padding:12px;text-align:center;margin-bottom:14px;">' +
      '<div style="font-size:1.1rem;font-weight:bold;margin-bottom:4px;">الموظف: ' + currentEmp.name + '</div>' +
      '<div style="font-size:0.85rem;color:' + t.subText + ';">الرقم الوظيفي: ' + (currentEmp.comp || uid) + ' | ' + (currentEmp.role || 'موظف قسم الطباعة') + '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;text-align:center;">' +
      '<div style="background:' + t.blueBox + ';padding:10px 6px;border-radius:12px;border:1px solid #3b82f6;">' +
      '<small style="display:block;font-size:11px;color:' + t.subText + ';">تقييم المسؤول (50%)</small>' +
      '<div style="font-size:18px;font-weight:bold;color:' + t.gold + ';margin-top:4px;">' + stats.managerShare + ' <span style="font-size:12px;">/ 50</span></div>' +
      '</div>' +
      '<div style="background:' + t.greenBox + ';padding:10px 6px;border-radius:12px;border:1px solid ' + t.accent + ';">' +
      '<small style="display:block;font-size:11px;color:' + t.subText + ';">الموارد البشرية (50%)</small>' +
      '<div style="font-size:18px;font-weight:bold;color:' + t.accent + ';margin-top:4px;">' + stats.hrShare + ' <span style="font-size:12px;">/ 50</span></div>' +
      '</div>' +
      '<div style="background:' + t.goldBox + ';padding:10px 6px;border-radius:12px;border:1px solid ' + t.gold + ';">' +
      '<small style="display:block;font-size:11px;color:' + t.subText + ';">المجموع السنوي</small>' +
      '<div style="font-size:18px;font-weight:bold;color:' + t.gold + ';margin-top:4px;">' + stats.totalAnnual + '%</div>' +
      '<span style="font-size:11px;background:rgba(251,191,36,0.2);padding:2px 6px;border-radius:6px;">' + stats.gradeLabel + '</span>' +
      '</div>' +
      '</div>' +
      '<div style="background:' + t.card + ';border:1px solid ' + t.border + ';border-radius:12px;padding:10px 12px;margin-bottom:14px;">' +
      '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:bold;margin-bottom:6px;">' +
      '<span>النسبة العامة: ' + stats.totalAnnual + '% - ' + stats.gradeLabel + '</span>' +
      '</div>' +
      '<div style="width:100%;height:12px;background:#334155;border-radius:99px;overflow:hidden;">' +
      '<div style="width:' + Math.min(100, stats.totalAnnual) + '%;height:100%;background:linear-gradient(90deg,#16a34a,#4ade80,#fbbf24);border-radius:99px;"></div>' +
      '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">' +
      monthsGrid +
      '</div>' +
      '<button onclick="window.print()" style="width:100%;background:#16a34a;color:#fff;border:none;border-radius:10px;padding:12px;font-weight:bold;font-size:15px;cursor:pointer;">🖨️ طباعة وحفظ التقرير (PDF)</button>' +
      '</div>';

    modal.style.display = "flex";
  }
}

// التبديل بين شاشة الإدخال وكشف تقييمات جميع الموظفين للمسؤول
function switchAdminEvalTab(tab) {
  const editDiv = document.getElementById("adminEditTab");
  const sumDiv = document.getElementById("adminSummaryTab");
  if (tab === "edit") {
    editDiv.style.display = "block";
    sumDiv.style.display = "none";
  } else {
    editDiv.style.display = "none";
    sumDiv.style.display = "block";
    renderAllEmployeesSummaryTable();
  }
}

// جدول كشف تقييمات جميع الموظفين للمسؤول
function renderAllEmployeesSummaryTable() {
  const t = getEvalTheme();
  const employees = getAllUniqueEmployees();
  const rows = employees
    .map(function (e) {
      const uid = String(e.id || e.comp || e.name);
      const rec = appState.evaluations[uid];
      if (!rec) {
        return (
          '<tr>' +
          '<td style="padding:8px;border:1px solid ' + t.border + ';">' + e.name + '</td>' +
          '<td colspan="4" style="padding:8px;border:1px solid ' + t.border + ';color:' + t.subText + ';text-align:center;">لم يُقيّم بعد</td>' +
          '</tr>'
        );
      }
      const stats = calculateAnnualStats(rec);
      const statusBadge = rec.read ? "👁️ مقروء" : rec.sent ? "✅ مرسل" : "⏳ محفوظ";
      return (
        '<tr>' +
        '<td style="padding:8px;border:1px solid ' + t.border + ';font-weight:bold;">' + e.name + '</td>' +
        '<td style="padding:8px;border:1px solid ' + t.border + ';text-align:center;">' + stats.managerShare + '/50</td>' +
        '<td style="padding:8px;border:1px solid ' + t.border + ';text-align:center;">' + stats.hrShare + '/50</td>' +
        '<td style="padding:8px;border:1px solid ' + t.border + ';text-align:center;font-weight:bold;color:' + t.accent + ';">' + stats.totalAnnual + '%</td>' +
        '<td style="padding:8px;border:1px solid ' + t.border + ';text-align:center;">' + statusBadge + '</td>' +
        '</tr>'
      );
    })
    .join("");

  document.getElementById("adminSummaryTab").innerHTML =
    '<div style="overflow-x:auto;">' +
    '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
    '<thead><tr style="background:#1e3a8a;color:#fff;">' +
    '<th style="padding:8px;border:1px solid ' + t.border + ';">الموظف</th>' +
    '<th style="padding:8px;border:1px solid ' + t.border + ';">المسؤول (50%)</th>' +
    '<th style="padding:8px;border:1px solid ' + t.border + ';">الموارد (50%)</th>' +
    '<th style="padding:8px;border:1px solid ' + t.border + ';">السنوي</th>' +
    '<th style="padding:8px;border:1px solid ' + t.border + ';">الحالة</th>' +
    '</tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '</table></div>';
}

// نموذج إدخال الدرجات للمسؤول (شبكة 3 × 4 مريحة للجوال)
function loadEmpEvalForm() {
  const t = getEvalTheme();
  const uid = document.getElementById("evalEmpSelect").value;
  if (!uid) return;
  const record = appState.evaluations[uid] || {
    year: 2026,
    months: Array(12).fill(""),
    hrScore: "",
    sent: false,
    read: false
  };
  const monthsNames = [
    "يناير (1)", "فبراير (2)", "مارس (3)",
    "أبريل (4)", "مايو (5)", "يونيو (6)",
    "يوليو (7)", "أغسطس (8)", "سبتمبر (9)",
    "أكتوبر (10)", "نوفمبر (11)", "ديسمبر (12)"
  ];

  const inputsHtml = monthsNames
    .map(function (m, i) {
      const val = record.months[i] !== undefined && record.months[i] !== null ? record.months[i] : "";
      return (
        '<div style="background:' + t.card + ';border:1px solid ' + t.border + ';border-radius:8px;padding:6px;">' +
        '<label style="font-size:12px;display:block;margin-bottom:4px;color:' + t.subText + ';">' + m + '</label>' +
        '<input type="number" min="0" max="100" id="eval_m_' + i + '" value="' + val + '" oninput="updateLiveEvalPreview()" placeholder="0-100" style="width:100%;padding:6px;border:1px solid ' + t.border + ';background:' + t.inputBg + ';color:' + t.text + ';border-radius:6px;box-sizing:border-box;text-align:center;font-weight:bold;">' +
        '</div>'
      );
    })
    .join("");

  const hrVal = record.hrScore !== undefined && record.hrScore !== null ? record.hrScore : "";

  document.getElementById("evalFormContainer").innerHTML =
    '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">' +
    inputsHtml +
    '</div>' +
    '<div style="background:' + t.card + ';padding:12px;border-radius:10px;border:1px solid ' + t.border + ';margin-bottom:14px;">' +
    '<label style="font-weight:bold;display:block;margin-bottom:6px;">درجة الموارد البشرية السنوية (من 50%):</label>' +
    '<input type="number" min="0" max="50" step="0.5" id="eval_hr" value="' + hrVal + '" oninput="updateLiveEvalPreview()" placeholder="أدخل درجة الموارد البشرية (0 - 50)" style="width:100%;padding:10px;border:1px solid ' + t.border + ';background:' + t.inputBg + ';color:' + t.text + ';border-radius:8px;box-sizing:border-box;font-weight:bold;">' +
    '<div id="evalLiveSummary" style="margin-top:10px;font-weight:bold;color:' + t.accent + ';"></div>' +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<button onclick="saveSingleEvaluation(true)" style="flex:1;background:#16a34a;color:#fff;border:none;border-radius:10px;padding:12px;font-weight:bold;cursor:pointer;">💾 حفظ وإرسال للموظف فوراً</button>' +
    '<button onclick="sendAllEvaluationsNow()" style="background:#1e3a8a;color:#fff;border:none;border-radius:10px;padding:12px;font-weight:bold;cursor:pointer;">📢 إرسال للجميع</button>' +
    '</div>';

  updateLiveEvalPreview();
}

function updateLiveEvalPreview() {
  const months = [];
  for (let i = 0; i < 12; i++) {
    months.push(document.getElementById("eval_m_" + i).value);
  }
  const hrScore = document.getElementById("eval_hr").value;
  const stats = calculateAnnualStats({ months: months, hrScore: hrScore });

  document.getElementById("evalLiveSummary").innerText =
    "المسؤول: " + stats.managerShare + "/50  |  الموارد: " + stats.hrShare + "/50  |  السنوي: " + stats.totalAnnual + "% (" + stats.gradeLabel + ")";
}

// حفظ وإرسال تقييم موظف محدد وتفعيل شارة التنبيه (1) لديه
async function saveSingleEvaluation(sendNow) {
  if (sendNow === undefined) sendNow = true;
  const selectEl = document.getElementById("evalEmpSelect");
  const uid = selectEl.value;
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
    sent: sendNow,
    read: false
  };

  const opt = selectEl.options[selectEl.selectedIndex];
  if (opt && !opt.text.includes("✅")) opt.text += " ✅";

  localStorage.setItem("print_app_cache", JSON.stringify(appState));
  if (typeof saveToCloud === "function") await saveToCloud();
  updateEvalNotificationBadge();
  alert("✅ تم حفظ وإرسال تقييم الموظف في السحابة، وسيظهر له إشعار أحمر (1)!");
}

// إرسال جماعي لكل الموظفين الذين تم إدخال درجاتهم
async function sendAllEvaluationsNow() {
  Object.keys(appState.evaluations || {}).forEach(function (uid) {
    appState.evaluations[uid].sent = true;
    appState.evaluations[uid].read = false;
  });
  localStorage.setItem("print_app_cache", JSON.stringify(appState));
  if (typeof saveToCloud === "function") await saveToCloud();
  updateEvalNotificationBadge();
  alert("✅ تم إرسال التقييمات لجميع الموظفين في السحابة!");
}

function closeEvalModal() {
  const modal = document.getElementById("evalSystemModal");
  if (modal) modal.style.display = "none";
}

// تفعيل فحص التنبيه عند تحميل الصفحة وتحديث البيانات
window.addEventListener("load", function () {
  setTimeout(initEvaluationsState, 1200);
});
// ربط زر "⭐ تقييمي" بقوة وتجاوز أي دالة قديمة
function forceBindMyEvalButton() {
  const chips = document.querySelectorAll("#quickTopNavBar .qnav-chip");
  chips.forEach(function (btn) {
    if (btn.textContent.indexOf("تقييمي") !== -1) {
      btn.onclick = function (e) {
        if (e) e.stopPropagation();
        openMyPersonalEvaluation();
      };
    }
  });
}

window.addEventListener("load", function () {
  setTimeout(forceBindMyEvalButton, 1500);
});
