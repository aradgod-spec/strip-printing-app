(function () {
  // 1. تحديث صور الأيقونات + إصلاح الشريط العلوي + دخول المسؤول
  function fixLayoutAndAdmin() {
    const fixIconsMap = {
      "قائد الآلة": "image_67d9ad72.jpg",
      "الصيانة": "image_25b367dc.jpg",
      "التقارير": "image_2ce6755e.jpg",
      "التقارير اليومية": "image_2ce6755e.jpg",
      "القرارات": "image_8acc8072.jpg"
    };

    document.querySelectorAll(".circle-btn img").forEach(img => {
      if (fixIconsMap[img.alt]) img.src = fixIconsMap[img.alt];
    });

    const styleFix = document.createElement("style");
    styleFix.innerHTML = `
      header { position: relative !important; }
      #quickTopNavBar {
        position: sticky !important;
        top: 0 !important;
        z-index: 1000 !important;
        padding: 10px 8px !important;
      }
    `;
    document.head.appendChild(styleFix);
  }

  // 2. بناء نافذة المحلل الذكي المتكامل + إدارة الجداول السريعة للمسؤول
  function initAiAnalyst() {
    fixLayoutAndAdmin();
    const adminPanel = document.getElementById("adminPanelView");
    if (!adminPanel || document.getElementById("openAiAnalystBtn")) return;

    const aiBtn = document.createElement("button");
    aiBtn.id = "openAiAnalystBtn";
    aiBtn.className = "submit-btn";
    aiBtn.style.cssText = "background: linear-gradient(135deg, #0f172a, #1e3a8a); border: 2px solid #38bdf8; margin-top: 8px;";
    aiBtn.innerHTML = "🤖 المحلل الذكي (تحليل وتعديل التقارير + الجداول + الطباعة)";
    aiBtn.onclick = openAiAnalystView;
    adminPanel.appendChild(aiBtn);

    const container = document.querySelector(".container");
    if (!container) return;

    const aiView = document.createElement("div");
    aiView.id = "aiAnalystView";
    aiView.className = "sub-view";
    aiView.innerHTML = `
      <div class="back-bar">
        <strong>🤖 المحلل الذكي وإدارة الجداول (للمسؤول)</strong>
        <button class="back-btn" onclick="openView('adminPanelView')">رجوع ↩</button>
      </div>

      <!-- القسم 1: ترتيب الجداول بالأسماء المحفوظة وإرسالها للصفحة الرئيسية -->
      <div class="item-card" style="border-right: 4px solid #b45309;">
        <strong>📅 1. توزيع الجداول من الأسماء المحفوظة وإرسالها للرئيسية</strong>
        <div style="display:flex; gap:6px; margin-top:8px;">
          <select id="aiEdMachine" onchange="renderSmartScheduleBox()" style="flex:1;">
            <option value="0">آلة كومباكتا 1</option>
            <option value="1">آلة كومباكتا 2</option>
            <option value="2">آلة الروتمان</option>
          </select>
          <select id="aiEdShift" onchange="renderSmartScheduleBox()" style="flex:1;">
            <option value="0">الصباح</option>
            <option value="1">مساء</option>
            <option value="2">الليل</option>
          </select>
        </div>
        <div id="smartScheduleBox" style="margin-top:8px;"></div>
        <button class="submit-btn" style="background:#15803d; margin-top:10px;" onclick="sendSmartScheduleHome()">🚀 اعتماد وإرسال الجدول للصفحة الرئيسية</button>
      </div>

      <!-- القسم 2: المحلل الذكي لفحص التقارير اليومية وتعديل أخطائها -->
      <div class="item-card" style="border-right: 4px solid #0284c7; margin-top:10px;">
        <strong>📝 2. فحص وتصحيح أخطاء التقارير اليومية</strong>
        <p style="font-size:0.85rem; margin:5px 0;">يفحص تقارير الموظفين، يكشف النقص والأخطاء، ويتيح لك تعديلها وحفظها.</p>
        <button class="submit-btn" style="background:#0284c7;" onclick="analyzeAndLoadReports()">🔍 تحليل وفحص جميع التقارير</button>
        <div id="aiReportsAuditBox" style="margin-top:8px;"></div>
      </div>

      <!-- القسم 3: حاسبة الإنتاج والتلف وخصم الورديات -->
      <div class="item-card" style="border-right: 4px solid #15803d; margin-top:10px;">
        <strong>📊 3. حساب الإنتاج والتلف وخصم الورديات</strong>
        <select id="aiMachineSelect" style="margin-top:6px;">
          <option value="آلة كومباكتا 1">آلة كومباكتا 1</option>
          <option value="آلة كومباكتا 2">آلة كومباكتا 2</option>
          <option value="آلة الروتمان">آلة الروتمان</option>
        </select>
        <select id="aiShiftSelect" style="margin-top:6px;">
          <option value="الصباح">وردية الصباح</option>
          <option value="مساء">وردية المساء</option>
          <option value="الليل">وردية الليل</option>
        </select>
        <input type="number" id="aiTotalProd" placeholder="إجمالي الإنتاج (مثال: 50000)" />
        <input type="number" id="aiWasteAmount" placeholder="كمية التلف / الهدر (مثال: 1200)" />
        <input type="number" id="aiShiftHours" placeholder="ساعات الوردية الفعلية (مثال: 7 أو 8)" value="8" />
        <input type="number" id="aiStopMinutes" placeholder="دقائق التوقف أو الخصم (مثال: 30)" value="0" />
        
        <label style="display:block; margin-top:8px; font-size:0.85rem;"><strong>📷 إرفاق صورة عينة أو عطل للتقرير (اختياري):</strong></label>
        <input type="file" id="aiReportImage" accept="image/*" onchange="previewAiImage(this)" style="margin-top:4px;" />
        <img id="aiImgPreview" style="display:none; max-width:100%; max-height:180px; border-radius:8px; margin-top:8px; border:1px solid #ccc;" />

        <button class="submit-btn" style="background:#15803d; margin-top:10px;" onclick="calculateSmartAnalysis()">⚡ استخراج التقرير الذكي</button>
      </div>

      <!-- القسم 4: بطاقة الطباعة -->
      <div id="aiPrintableReport" class="item-card" style="display:none; border: 2px solid #1e3a8a; margin-top:10px; background:#ffffff; color:#0f172a;">
        <div id="aiReportBody" style="white-space:pre-line; line-height:1.6;"></div>
        <img id="aiReportFinalImg" style="display:none; max-width:100%; max-height:220px; border-radius:8px; margin-top:10px;" />
        <button class="submit-btn no-print" style="background:#1e3a8a; margin-top:12px;" onclick="printAiReport()">🖨️ طباعة التقرير / حفظ PDF</button>
      </div>
    `;
    container.appendChild(aiView);
  }

  window.openAiAnalystView = function () {
    if (typeof isAdmin === "undefined" || !isAdmin) {
      alert("⛔ هذه الميزة مخصصة للمسؤول فقط!");
      return;
    }
    openView("aiAnalystView");
    renderSmartScheduleBox();
  };

  // --- وظيفة 1: بناء الجدول بالأسماء المحفوظة حسب المسمى الوظيفي ---
  window.renderSmartScheduleBox = function () {
    const m = document.getElementById("aiEdMachine").value;
    const s = document.getElementById("aiEdShift").value;
    const box = document.getElementById("smartScheduleBox");
    if (!box) return;

    const rolesList = (typeof roleHeaders !== "undefined" && Array.isArray(roleHeaders)) ? roleHeaders : [
      { key: "op1", title: "مشغل آلة أول" },
      { key: "op2", title: "مشغل آلة" },
      { key: "asst", title: "مساعد فني" },
      { key: "sticker", title: "عامل ستيكر" },
      { key: "daily", title: "عامل يومي" }
    ];

    if (!appState.schedule) appState.schedule = {};
    if (!Array.isArray(appState.staffPool)) appState.staffPool = [];

    box.innerHTML = rolesList.map(r => {
      const key = `m${m}_s${s}_${r.key}`;
      if (!Array.isArray(appState.schedule[key])) appState.schedule[key] = [];
      const assigned = appState.schedule[key];

      // جلب الموظفين المحفوظين بنفس المسمى الوظيفي
      const matching = appState.staffPool.filter(st => st.role === r.title);
      const optionsHtml = `<option value="">-- اختر من (${r.title}) المحفوظين (${matching.length}) --</option>` +
        matching.map((st, idx) => `<option value="${idx}">${st.name} (${st.comp})</option>`).join("");

      const assignedHtml = assigned.map((emp, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(21,128,61,0.12); padding:5px 8px; border-radius:6px; margin-top:4px;">
          <span>✅ <strong>${emp.name}</strong> (${emp.comp})</span>
          <button class="del-btn" onclick="appState.schedule['${key}'].splice(${idx},1); renderSmartScheduleBox();">حذف</button>
        </div>
      `).join("");

      return `
        <div style="border:1px solid #334155; border-radius:8px; padding:8px; margin-top:8px;">
          <strong style="color:var(--green);">🏷️ ${r.title}:</strong>
          <select style="margin-top:5px;" onchange="if(this.value!==''){ const list = appState.staffPool.filter(st => st.role === '${r.title}'); const st = list[this.value]; appState.schedule['${key}'].push({name:st.name, comp:st.comp}); renderSmartScheduleBox(); }">
            ${optionsHtml}
          </select>
          <div style="display:flex; gap:4px; margin-top:5px;">
            <input type="text" id="newEmpName_${r.key}" placeholder="أو اكتب اسماً جديداً..." style="margin:0; flex:2;" />
            <input type="text" id="newEmpComp_${r.key}" placeholder="الكمبيوتر" style="margin:0; flex:1;" />
            <button class="sm-btn" style="background:var(--primary);" onclick="addAndSaveNewWorker('${key}', '${r.key}', '${r.title}')">+ حفظ</button>
          </div>
          ${assignedHtml}
        </div>
      `;
    }).join("");
  };

  window.addAndSaveNewWorker = function (key, rKey, rTitle) {
    const nInp = document.getElementById(`newEmpName_${rKey}`);
    const cInp = document.getElementById(`newEmpComp_${rKey}`);
    const name = nInp.value.trim();
    const comp = cInp.value.trim() || "—";
    if (!name) return alert("اكتب اسم الموظف أولاً");

    appState.schedule[key].push({ name, comp });
    if (!appState.staffPool.some(s => s.name === name && s.role === rTitle)) {
      appState.staffPool.push({ name, comp, role: rTitle });
    }
    renderSmartScheduleBox();
  };

  window.sendSmartScheduleHome = async function () {
    const m = parseInt(document.getElementById("aiEdMachine").value);
    const s = parseInt(document.getElementById("aiEdShift").value);
    if (typeof currentMachine !== "undefined") currentMachine = m;
    if (typeof currentShift !== "undefined") currentShift = s;
    if (typeof renderTable === "function") renderTable();
    if (typeof saveToCloud === "function") await saveToCloud();
    alert("✅ تم اعتماد الجدول وإرساله للصفحة الرئيسية بنجاح!");
    if (typeof goHome === "function") goHome();
  };

  // --- وظيفة 2: فحص وتصحيح أخطاء التقارير اليومية ---
  window.analyzeAndLoadReports = function () {
    const auditBox = document.getElementById("aiReportsAuditBox");
    if (!auditBox) return;

    if (!Array.isArray(appState.reports) || appState.reports.length === 0) {
      auditBox.innerHTML = `<div class="item-card">لا توجد تقارير يومية مسجلة حالياً لفحصها.</div>`;
      return;
    }

    auditBox.innerHTML = appState.reports.map((rep, idx) => {
      let warnings = [];
      if (!rep.done || rep.done === "—" || rep.done.length < 4) warnings.push("⚠️ خانة الإنجاز قصيرة أو فارغة");
      if (!rep.machine) warnings.push("⚠️ اسم الآلة غير محدد");

      const statusBadge = warnings.length > 0
        ? `<div style="color:#dc2626; font-size:0.8rem; margin-bottom:4px;">${warnings.join(" | ")}</div>`
        : `<div style="color:#15803d; font-size:0.8rem; margin-bottom:4px;">✅ التقرير سليم ومكتمل</div>`;

      return `<div class="item-card" style="border:1px solid #334155; margin-top:8px;">
        <strong>🖨️ ${rep.machine || "غير محدد"}</strong> (${rep.date || ""})
        ${statusBadge}
        <label style="font-size:0.8rem; display:block; margin-top:4px;">تعديل ما تم إنجازه:</label>
        <textarea id="editRepDone_${idx}" rows="2">${rep.done || ""}</textarea>
        <label style="font-size:0.8rem; display:block; margin-top:4px;">تعديل ما تم الاستغناء عنه:</label>
        <textarea id="editRepDrop_${idx}" rows="2">${rep.dropped || ""}</textarea>
        <div style="display:flex; gap:6px; margin-top:6px;">
          <button class="sm-btn" style="background:var(--green); flex:1;" onclick="saveCorrectedReport(${idx})">💾 حفظ التعديل</button>
          <button class="del-btn" onclick="deleteBadReport(${idx})">حذف 🗑️</button>
        </div>
      </div>`;
    }).join("");
  };

  window.saveCorrectedReport = async function (idx) {
    appState.reports[idx].done = document.getElementById(`editRepDone_${idx}`).value.trim() || "—";
    appState.reports[idx].dropped = document.getElementById(`editRepDrop_${idx}`).value.trim() || "—";
    if (typeof renderReports === "function") renderReports();
    if (typeof saveToCloud === "function") await saveToCloud();
    alert("✅ تم تصحيح التقرير وحفظه بنجاح!");
    analyzeAndLoadReports();
  };

  window.deleteBadReport = async function (idx) {
    if (!confirm("هل تريد حذف هذا التقرير نهائياً؟")) return;
    appState.reports.splice(idx, 1);
    if (typeof renderReports === "function") renderReports();
    if (typeof saveToCloud === "function") await saveToCloud();
    analyzeAndLoadReports();
  };

  // --- وظيفة 3: حاسبة الإنتاج والتلف والطباعة ---
  window.previewAiImage = function (input) {
    const preview = document.getElementById("aiImgPreview");
    const finalImg = document.getElementById("aiReportFinalImg");
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = function (e) {
        preview.src = e.target.result; preview.style.display = "block";
        finalImg.src = e.target.result; finalImg.style.display = "block";
      };
      reader.readAsDataURL(input.files[0]);
    }
  };

  window.calculateSmartAnalysis = function () {
    const machine = document.getElementById("aiMachineSelect").value;
    const shift = document.getElementById("aiShiftSelect").value;
    const total = parseFloat(document.getElementById("aiTotalProd").value) || 0;
    const waste = parseFloat(document.getElementById("aiWasteAmount").value) || 0;
    const hours = parseFloat(document.getElementById("aiShiftHours").value) || 8;
    const stopMins = parseFloat(document.getElementById("aiStopMinutes").value) || 0;

    if (total <= 0) return alert("يرجى إدخال إجمالي الإنتاج أولاً");

    const netProd = Math.max(0, total - waste);
    const wastePercent = ((waste / total) * 100).toFixed(2);
    const effectiveHours = Math.max(0.1, hours - (stopMins / 60)).toFixed(2);
    const hourlyRate = Math.round(netProd / effectiveHours);

    let statusText = "🟢 أداء ممتاز (نسبة التلف ضمن الحد الآمن)";
    if (wastePercent > 5) statusText = "🔴 تنبيه: نسبة التلف مرتفعة وتحتاج فحص فني";
    else if (wastePercent > 2.5) statusText = "🟡 أداء متوسط (يُنصح بمراقبة الهدر)";

    const now = new Date().toLocaleString("ar-SA");
    document.getElementById("aiReportBody").innerText =
      `📋 تقرير التحليل الذكي - قسم الطباعة الشريطية\n` +
      `📅 التاريخ: ${now}\n` +
      `🖨️ الآلة: ${machine} | الوردية: ${shift}\n` +
      `----------------------------------------\n` +
      `• إجمالي الإنتاج الكلي: ${total.toLocaleString()}\n` +
      `• كمية التلف (الهدر): ${waste.toLocaleString()} (${wastePercent}%)\n` +
      `• صافي الإنتاج السليم: ${netProd.toLocaleString()}\n` +
      `• ساعات الوردية المجدولة: ${hours} ساعة\n` +
      `• خصم التوقفات: ${stopMins} دقيقة (الصافي الفعلي: ${effectiveHours} ساعة)\n` +
      `• معدل الإنتاج الصافي في الساعة: ${hourlyRate.toLocaleString()} / ساعة\n` +
      `----------------------------------------\n` +
      `💡 تقييم المحلل الذكي:\n${statusText}`;
    document.getElementById("aiPrintableReport").style.display = "block";
  };

  window.printAiReport = function () {
    const content = document.getElementById("aiPrintableReport").innerHTML;
    const win = window.open("", "", "width=800,height=600");
    win.document.write(`<html lang="ar" dir="rtl"><head><title>تقرير المحلل الذكي</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:20px;direction:rtl;}.no-print{display:none!important;}img{max-width:300px;margin-top:15px;border:1px solid #000;}</style></head><body>${content}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 400);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAiAnalyst);
  } else {
    initAiAnalyst();
  }
})();
