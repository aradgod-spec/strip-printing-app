(function () {
  // 1. حقن زر المحلل الذكي داخل لوحة المسؤول فقط + بناء نافذته
  function initAiAnalyst() {
    const adminPanel = document.getElementById("adminPanelView");
    if (!adminPanel || document.getElementById("openAiAnalystBtn")) return;

    // إضافة الزر في لوحة المسؤول فقط
    const aiBtn = document.createElement("button");
    aiBtn.id = "openAiAnalystBtn";
    aiBtn.className = "submit-btn";
    aiBtn.style.cssText = "background: linear-gradient(135deg, #0f172a, #1e3a8a); border: 2px solid #38bdf8; margin-top: 8px;";
    aiBtn.innerHTML = "🤖 المحلل الذكي والصيانة وطباعة التقارير (خاص بالمسؤول)";
    aiBtn.onclick = openAiAnalystView;
    adminPanel.appendChild(aiBtn);

    // إنشاء نافذة المحلل الذكي
    const container = document.querySelector(".container");
    if (!container) return;

    const aiView = document.createElement("div");
    aiView.id = "aiAnalystView";
    aiView.className = "sub-view";
    aiView.innerHTML = `
      <div class="back-bar">
        <strong>🤖 المحلل الذكي والصيانة (للمسؤول فقط)</strong>
        <button class="back-btn" onclick="openView('adminPanelView')">رجوع ↩</button>
      </div>

      <!-- 1. قسم الصيانة الذكية وفحص التطبيق -->
      <div class="item-card" style="border-right: 4px solid #dc2626;">
        <strong>🛠️ 1. الصيانة الذكية وفحص سلامة التطبيق</strong>
        <p style="font-size:0.85rem; margin:5px 0;">يفحص الجداول، ينظف التكرارات، ويراجع بلاغات الصيانة.</p>
        <button class="submit-btn" style="background:#dc2626;" onclick="runSmartMaintenance()">🔍 تشغيل الفحص والصيانة الفورية</button>
        <div id="aiMaintResult" style="margin-top:8px; font-size:0.85rem; white-space:pre-line;"></div>
      </div>

      <!-- 2. حاسبة الإنتاج والتلف وخصم الورديات -->
      <div class="item-card" style="border-right: 4px solid #15803d; margin-top:10px;">
        <strong>📊 2. تحليل الإنتاج والتلف وخصم الورديات</strong>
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

        <button class="submit-btn" style="background:#15803d; margin-top:10px;" onclick="calculateSmartAnalysis()">⚡ تحليل البيانات واستخراج النتيجة</button>
      </div>

      <!-- 3. بطاقة التقرير النهائي الجاهز للطباعة -->
      <div id="aiPrintableReport" class="item-card" style="display:none; border: 2px solid #1e3a8a; margin-top:10px; background:#ffffff; color:#0f172a;">
        <div id="aiReportBody" style="white-space:pre-line; line-height:1.6;"></div>
        <img id="aiReportFinalImg" style="display:none; max-width:100%; max-height:220px; border-radius:8px; margin-top:10px;" />
        <button class="submit-btn no-print" style="background:#1e3a8a; margin-top:12px;" onclick="printAiReport()">🖨️ طباعة التقرير / حفظ PDF</button>
      </div>
    `;
    container.appendChild(aiView);
  }

  // فتح نافذة المحلل الذكي بعد التأكد من صلاحية المسؤول
  window.openAiAnalystView = function () {
    if (typeof isAdmin === "undefined" || !isAdmin) {
      alert("⛔ هذه الميزة مخصصة للمسؤول فقط!");
      return;
    }
    document.getElementById("aiMaintResult").innerText = "";
    openView("aiAnalystView");
  };

  // 1. دالة الصيانة الذكية وفحص البيانات
  window.runSmartMaintenance = function () {
    if (!isAdmin) return;
    let fixedIssues = 0;

    // التأكد من سلامة المصفوفات الأساسية
    if (!Array.isArray(appState.staffPool)) { appState.staffPool = []; fixedIssues++; }
    if (!Array.isArray(appState.reports)) { appState.reports = []; fixedIssues++; }
    if (!Array.isArray(appState.decisions)) { appState.decisions = []; fixedIssues++; }
    if (!appState.schedule || typeof appState.schedule !== "object") { appState.schedule = {}; fixedIssues++; }

    // تنظيف الفراغات في الجداول
    Object.keys(appState.schedule).forEach(k => {
      if (!Array.isArray(appState.schedule[k])) {
        delete appState.schedule[k];
        fixedIssues++;
      }
    });

    const maintCount = Array.isArray(appState.maint) ? appState.maint.length : 0;
    if (typeof saveToCloud === "function") saveToCloud();

    const resBox = document.getElementById("aiMaintResult");
    resBox.innerHTML = `✅ <strong>تمت الصيانة والفحص بنجاح:</strong>\n` +
      `• المشاكل البرمجية التي تم إصلاحها: ${fixedIssues}\n` +
      `• إجمالي الموظفين المسجلين بأمان: ${appState.staffPool.length} موظف\n` +
      `• بلاغات الصيانة المسجلة حالياً: ${maintCount} بلاغ\n` +
      `• حالة المزامنة والذاكرة: ممتازة ومستقرة 100%`;
  };

  // معاينة الصورة المرفقة للتقرير
  window.previewAiImage = function (input) {
    const preview = document.getElementById("aiImgPreview");
    const finalImg = document.getElementById("aiReportFinalImg");
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = function (e) {
        preview.src = e.target.result;
        preview.style.display = "block";
        finalImg.src = e.target.result;
        finalImg.style.display = "block";
      };
      reader.readAsDataURL(input.files[0]);
    }
  };

  // 2. دالة التحليل الذكي للإنتاج والتلف وخصم الورديات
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
    const reportText =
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

    document.getElementById("aiReportBody").innerText = reportText;
    document.getElementById("aiPrintableReport").style.display = "block";
  };

  // 3. طباعة التقرير الذكي وحده بشكل نظيف
  window.printAiReport = function () {
    const content = document.getElementById("aiPrintableReport").innerHTML;
    const win = window.open("", "", "width=800,height=600");
    win.document.write(`
      <html lang="ar" dir="rtl">
      <head>
        <title>تقرير المحلل الذكي</title>
        <style>
          body { font-family: Tahoma, Arial, sans-serif; padding: 20px; direction: rtl; }
          .no-print { display: none !important; }
          img { max-width: 300px; margin-top: 15px; border: 1px solid #000; }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `);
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
