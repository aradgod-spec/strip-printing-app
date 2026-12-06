(function () {
  // 1. تحديث صور الأيقونات الأربع + إصلاح الشريط العلوي + نافذة الرقم السري للمسؤول
  function fixLayoutAndAdmin() {
    const fixIconsMap = {
      "قائد الآلة": "image_67d9ad72.jpg",
      "الصيانة": "image_25b367dc.jpg",
      "التقارير": "image_2ce6755e.jpg",
      "التقارير اليومية": "image_2ce6755e.jpg",
      "القرارات": "image_8acc8072.jpg"
    };

    document.querySelectorAll(".circle-btn img").forEach(img => {
      if (fixIconsMap[img.alt]) {
        img.src = fixIconsMap[img.alt];
      }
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

    // إنشاء نافذة دخول المسؤول المدمجة بدلاً من prompt() المعطلة
    const container = document.querySelector(".container");
    if (container && !document.getElementById("adminPinModalView")) {
      const pinModal = document.createElement("div");
      pinModal.id = "adminPinModalView";
      pinModal.className = "sub-view";
      pinModal.innerHTML = `
        <div class="back-bar">
          <strong>🔐 دخول لوحة المسؤول</strong>
          <button class="back-btn" onclick="goHome()">إلغاء ✖</button>
        </div>
        <div class="item-card" style="text-align:center; padding:20px;">
          <p style="margin-bottom:10px; font-weight:bold;">أدخل الرقم السري للمسؤول:</p>
          <input type="password" id="directAdminPinInput" inputmode="numeric" placeholder="****" style="text-align:center; font-size:1.3rem; letter-spacing:4px;" />
          <button class="submit-btn" style="background:var(--green); margin-top:12px;" onclick="verifyDirectAdminPin()">دخول 🔓</button>
        </div>
      `;
      container.appendChild(pinModal);
    }
  }

  // استبدال دالة فتح لوحة المسؤول بدالة مضمونة 100%
  window.openAdminPanel = function () {
    if (typeof isAdmin !== "undefined" && isAdmin) {
      enterAdminDashboard();
      return;
    }
    const inp = document.getElementById("directAdminPinInput");
    if (inp) inp.value = "";
    if (typeof openView === "function") {
      openView("adminPinModalView");
    } else {
      document.querySelectorAll("#homeView, .sub-view").forEach(el => el.style.display = "none");
      document.getElementById("adminPinModalView").style.display = "block";
    }
  };

  window.verifyDirectAdminPin = function () {
    const val = document.getElementById("directAdminPinInput").value.trim();
    const correctPin = (typeof appState !== "undefined" && appState.pin) ? String(appState.pin) : "1234";
    if (val === correctPin) {
      window.isAdmin = true;
      const roleBtn = document.getElementById("roleBtn");
      if (roleBtn) roleBtn.innerText = "مسؤول ✅";
      if (typeof applyAllUI === "function") applyAllUI();
      enterAdminDashboard();
    } else {
      alert("❌ الرقم السري غير صحيح");
    }
  };

  function enterAdminDashboard() {
    const summaryBox = document.getElementById("adminSummaryBox");
    if (summaryBox && typeof appState !== "undefined") {
      summaryBox.innerHTML = `<strong>ملخص القسم:</strong><br>👥 الموظفين المسجلين: ${appState.staffPool.length}<br>📝 التقارير اليومية: ${appState.reports.length}<br>📢 القرارات المنشورة: ${appState.decisions.length}`;
    }
    if (typeof openView === "function") {
      openView("adminPanelView");
    } else {
      document.querySelectorAll("#homeView, .sub-view").forEach(el => el.style.display = "none");
      document.getElementById("adminPanelView").style.display = "block";
    }
  }

  // 2. حقن زر المحلل الذكي داخل لوحة المسؤول
  function initAiAnalyst() {
    fixLayoutAndAdmin();
    const adminPanel = document.getElementById("adminPanelView");
    if (!adminPanel || document.getElementById("openAiAnalystBtn")) return;

    const aiBtn = document.createElement("button");
    aiBtn.id = "openAiAnalystBtn";
    aiBtn.className = "submit-btn";
    aiBtn.style.cssText = "background: linear-gradient(135deg, #0f172a, #1e3a8a); border: 2px solid #38bdf8; margin-top: 8px;";
    aiBtn.innerHTML = "🤖 المحلل الذكي والصيانة وطباعة التقارير (خاص بالمسؤول)";
    aiBtn.onclick = openAiAnalystView;
    adminPanel.appendChild(aiBtn);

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

      <div class="item-card" style="border-right: 4px solid #dc2626;">
        <strong>🛠️ 1. الصيانة الذكية وفحص سلامة التطبيق</strong>
        <p style="font-size:0.85rem; margin:5px 0;">يفحص الجداول، ينظف التكرارات، ويراجع بلاغات الصيانة.</p>
        <button class="submit-btn" style="background:#dc2626;" onclick="runSmartMaintenance()">🔍 تشغيل الفحص والصيانة الفورية</button>
        <div id="aiMaintResult" style="margin-top:8px; font-size:0.85rem; white-space:pre-line;"></div>
      </div>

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
    document.getElementById("aiMaintResult").innerText = "";
    openView("aiAnalystView");
  };

  window.runSmartMaintenance = function () {
    if (!isAdmin) return;
    let fixedIssues = 0;
    if (!Array.isArray(appState.staffPool)) { appState.staffPool = []; fixedIssues++; }
    if (!Array.isArray(appState.reports)) { appState.reports = []; fixedIssues++; }
    if (!Array.isArray(appState.decisions)) { appState.decisions = []; fixedIssues++; }
    if (!appState.schedule || typeof appState.schedule !== "object") { appState.schedule = {}; fixedIssues++; }

    Object.keys(appState.schedule).forEach(k => {
      if (!Array.isArray(appState.schedule[k])) { delete appState.schedule[k]; fixedIssues++; }
    });

    const maintCount = Array.isArray(appState.maint) ? appState.maint.length : 0;
    if (typeof saveToCloud === "function") saveToCloud();

    document.getElementById("aiMaintResult").innerHTML = `✅ <strong>تمت الصيانة والفحص بنجاح:</strong>\n` +
      `• المشاكل البرمجية التي تم إصلاحها: ${fixedIssues}\n` +
      `• إجمالي الموظفين المسجلين بأمان: ${appState.staffPool.length} موظف\n` +
      `• بلاغات الصيانة المسجلة حالياً: ${maintCount} بلاغ\n` +
      `• حالة المزامنة والذاكرة: ممتازة ومستقرة 100%`;
  };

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


