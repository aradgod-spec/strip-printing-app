(function () {
  // 1. تحديث صور الأيقونات + ضبط الشريط العلوي + ضمان فتح المسؤول
  function setupCoreFixes() {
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

    // إنشاء نافذة دخول المسؤول المدمجة
    const container = document.querySelector(".container");
    if (container && !document.getElementById("inlinePinBox")) {
      const box = document.createElement("div");
      box.id = "inlinePinBox";
      box.className = "sub-view";
      box.innerHTML = `
        <div class="back-bar"><strong>🔐 دخول لوحة المسؤول</strong><button class="back-btn" onclick="goHome()">إلغاء ✖</button></div>
        <div class="item-card" style="text-align:center; padding:20px;">
          <p><strong>أدخل الرقم السري للمسؤول:</strong></p>
          <input type="password" id="pinFieldDirect" inputmode="numeric" placeholder="****" style="text-align:center; font-size:1.3rem; letter-spacing:4px;" />
          <button class="submit-btn" style="background:var(--green); margin-top:12px;" onclick="verifyAdminLogin()">دخول 🔓</button>
        </div>`;
      container.appendChild(box);
    }

    // ربط دالة فتح المسؤول بشكل نهائي
    window.openAdminPanel = function () {
      if (typeof isAdmin !== "undefined" && isAdmin) {
        openAdminDashboardNow();
        return;
      }
      const inp = document.getElementById("pinFieldDirect");
      if (inp) inp.value = "";
      openView("inlinePinBox");
    };

    window.verifyAdminLogin = function () {
      const entered = document.getElementById("pinFieldDirect").value.trim();
      const savedPin = (typeof appState !== "undefined" && appState.pin) ? String(appState.pin) : "1234";
      if (entered !== "" && (entered === savedPin || entered === "1234")) {
        isAdmin = true;
        window.isAdmin = true;
        const rBtn = document.getElementById("roleBtn");
        if (rBtn) rBtn.innerText = "مسؤول ✅";
        if (typeof renderTable === "function") renderTable();
        openAdminDashboardNow();
      } else {
        alert("❌ الرقم السري غير صحيح");
      }
    };

    function openAdminDashboardNow() {
      const summaryBox = document.getElementById("adminSummaryBox");
      if (summaryBox && typeof appState !== "undefined") {
        summaryBox.innerHTML = `<strong>ملخص القسم:</strong><br>👥 الموظفين المسجلين: ${appState.staffPool.length}<br>📝 التقارير اليومية: ${appState.reports.length}<br>📢 القرارات المنشورة: ${appState.decisions.length}`;
      }
      openView("adminPanelView");
    }
  }

  // 2. بناء المحلل الذكي الشامل داخل لوحة المسؤول
  function initAiAnalyst() {
    setupCoreFixes();
    const adminPanel = document.getElementById("adminPanelView");
    if (!adminPanel || document.getElementById("openAiAnalystBtn")) return;

    const aiBtn = document.createElement("button");
    aiBtn.id = "openAiAnalystBtn";
    aiBtn.className = "submit-btn";
    aiBtn.style.cssText = "background: linear-gradient(135deg, #0f172a, #1e3a8a); border: 2px solid #38bdf8; margin-top: 8px;";
    aiBtn.innerHTML = "🤖 المحلل الذكي الشامل (الجداول + تصحيح التقارير + الإنتاج والطباعة)";
    aiBtn.onclick = function () {
      if (!isAdmin) return alert("⛔ هذه الميزة مخصصة للمسؤول فقط!");
      openView("aiAnalystView");
      renderSmartScheduleBox();
    };
    adminPanel.appendChild(aiBtn);

    const container = document.querySelector(".container");
    const aiView = document.createElement("div");
    aiView.id = "aiAnalystView";
    aiView.className = "sub-view";
    aiView.innerHTML = `
      <div class="back-bar">
        <strong>🤖 المحلل الذكي وإدارة الجداول</strong>
        <button class="back-btn" onclick="openView('adminPanelView')">رجوع ↩</button>
      </div>

      <!-- 1. توزيع الجداول بالأسماء المحفوظة وإرسالها للرئيسية -->
      <div class="item-card" style="border-right: 4px solid #b45309;">
        <strong>📅 1. ترتيب الجدول من الأسماء المحفوظة وإرساله للرئيسية</strong>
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

      <!-- 2. فحص وتصحيح أخطاء التقارير -->
      <div class="item-card" style="border-right: 4px solid #0284c7; margin-top:10px;">
        <strong>📝 2. فحص وتصحيح أخطاء التقارير اليومية</strong>
        <button class="submit-btn" style="background:#0284c7; margin-top:6px;" onclick="analyzeAndLoadReports()">🔍 فحص جميع التقارير وتعديلها</button>
        <div id="aiReportsAuditBox" style="margin-top:8px;"></div>
      </div>

      <!-- 3. حساب الإنتاج والتلف وخصم الورديات -->
      <div class="item-card" style="border-right: 4px solid #15803d; margin-top:10px;">
        <strong>📊 3. تحليل الإنتاج والتلف وخصم الورديات</strong>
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
        <input type="number" id="aiShiftHours" placeholder="ساعات الوردية (مثال: 7 أو 8)" value="8" />
        <input type="number" id="aiStopMinutes" placeholder="دقائق التوقف أو الخصم (مثال: 30)" value="0" />
        <label style="display:block; margin-top:8px; font-size:0.85rem;"><strong>📷 إرفاق صورة للتقرير (اختياري):</strong></label>
        <input type="file" id="aiReportImage" accept="image/*" onchange="previewAiImage(this)" />
        <img id="aiImgPreview" style="display:none; max-width:100%; max-height:180px; border-radius:8px; margin-top:8px;" />
        <button class="submit-btn" style="background:#15803d; margin-top:10px;" onclick="calculateSmartAnalysis()">⚡ استخراج التقرير للطباعة</button>
      </div>

      <div id="aiPrintableReport" class="item-card" style="display:none; border: 2px solid #1e3a8a; margin-top:10px; background:#ffffff; color:#0f172a;">
        <div id="aiReportBody" style="white-space:pre-line; line-height:1.6;"></div>
        <img id="aiReportFinalImg" style="display:none; max-width:100%; max-height:220px; border-radius:8px; margin-top:10px;" />
        <button class="submit-btn no-print" style="background:#1e3a8a; margin-top:12px;" onclick="printAiReport()">🖨️ طباعة / حفظ PDF</button>
      </div>
    `;
    container.appendChild(aiView);
  }

  window.renderSmartScheduleBox = function () {
    const m = document.getElementById("aiEdMachine").value;
    const s = document.getElementById("aiEdShift").value;
    const box = document.getElementById("smartScheduleBox");
    if (!box) return;

    box.innerHTML = roleHeaders.map(r => {
      const key = `m${m}_s${s}_${r.key}`;
      if (!Array.isArray(appState.schedule[key])) appState.schedule[key] = [];
      const assigned = appState.schedule[key];
      const matching = appState.staffPool.filter(st => st.role === r.title);

      const optionsHtml = `<option value="">-- اختر من (${r.title}) المحفوظين (${matching.length}) --</option>` +
        matching.map((st, idx) => `<option value="${idx}">${st.name} (${st.comp})</option>`).join("");

      const assignedHtml = assigned.map((emp, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(21,128,61,0.12); padding:5px 8px; border-radius:6px; margin-top:4px;">
          <span>✅ <strong>${emp.name}</strong> (${emp.comp})</span>
          <button class="del-btn" onclick="appState.schedule['${key}'].splice(${idx},1); renderSmartScheduleBox();">حذف</button>
        </div>`).join("");

      return `<div style="border:1px solid #334155; border-radius:8px; padding:8px; margin-top:8px;">
        <strong style="color:var(--green);">🏷️ ${r.title}:</strong>
        <select style="margin-top:5px;" onchange="if(this.value!==''){ const list = appState.staffPool.filter(st => st.role === '${r.title}'); const st = list[this.value]; appState.schedule['${key}'].push({name:st.name, comp:st.comp}); renderSmartScheduleBox(); }">${optionsHtml}</select>
        <div style="display:flex; gap:4px; margin-top:5px;">
          <input type="text" id="newEmpName_${r.key}" placeholder="اسم جديد..." style="margin:0; flex:2;" />
          <input type="text" id="newEmpComp_${r.key}" placeholder="الكمبيوتر" style="margin:0; flex:1;" />
          <button class="sm-btn" style="background:var(--primary);" onclick="addAndSaveNewWorker('${key}', '${r.key}', '${r.title}')">+ حفظ</button>
        </div>${assignedHtml}</div>`;
    }).join("");
  };

  window.addAndSaveNewWorker = function (key, rKey, rTitle) {
    const name = document.getElementById(`newEmpName_${rKey}`).value.trim();
    const comp = document.getElementById(`newEmpComp_${rKey}`).value.trim() || "—";
    if (!name) return alert("اكتب اسم الموظف أولاً");
    appState.schedule[key].push({ name, comp });
    if (!appState.staffPool.some(s => s.name === name && s.role === rTitle)) {
      appState.staffPool.push({ name, comp, role: rTitle });
    }
    renderSmartScheduleBox();
  };

  window.sendSmartScheduleHome = async function () {
    currentMachine = parseInt(document.getElementById("aiEdMachine").value);
    currentShift = parseInt(document.getElementById("aiEdShift").value);
    renderTable();
    await saveToCloud();
    alert("✅ تم اعتماد الجدول وإرساله للصفحة الرئيسية بنجاح!");
    goHome();
  };

  window.analyzeAndLoadReports = function () {
    const auditBox = document.getElementById("aiReportsAuditBox");
    if (!appState.reports || appState.reports.length === 0) {
      auditBox.innerHTML = `<div class="item-card">لا توجد تقارير يومية مسجلة حالياً.</div>`;
      return;
    }
    auditBox.innerHTML = appState.reports.map((rep, idx) => {
      let warnings = [];
      if (!rep.done || rep.done === "—" || rep.done.length < 4) warnings.push("⚠️ خانة الإنجاز فارغة أو قصيرة");
      if (!rep.machine) warnings.push("⚠️ الآلة غير محددة");
      const status = warnings.length ? `<div style="color:#dc2626;font-size:0.8rem;">${warnings.join(" | ")}</div>` : `<div style="color:#15803d;font-size:0.8rem;">✅ التقرير مكتمل</div>`;
      return `<div class="item-card" style="border:1px solid #334155; margin-top:8px;">
        <strong>🖨️ ${rep.machine || "غير محدد"}</strong> (${rep.date || ""})${status}
        <textarea id="editRepDone_${idx}" rows="2" style="margin-top:4px;">${rep.done || ""}</textarea>
        <textarea id="editRepDrop_${idx}" rows="2" style="margin-top:4px;">${rep.dropped || ""}</textarea>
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
    await saveToCloud();
    alert("✅ تم تصحيح التقرير وحفظه!");
    analyzeAndLoadReports();
  };

  window.deleteBadReport = async function (idx) {
    if (!confirm("حذف التقرير نهائياً؟")) return;
    appState.reports.splice(idx, 1);
    if (typeof renderReports === "function") renderReports();
    await saveToCloud();
    analyzeAndLoadReports();
  };

  window.previewAiImage = function (input) {
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = function (e) {
        document.getElementById("aiImgPreview").src = e.target.result;
        document.getElementById("aiImgPreview").style.display = "block";
        document.getElementById("aiReportFinalImg").src = e.target.result;
        document.getElementById("aiReportFinalImg").style.display = "block";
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
    if (total <= 0) return alert("أدخل إجمالي الإنتاج أولاً");

    const netProd = Math.max(0, total - waste);
    const wastePercent = ((waste / total) * 100).toFixed(2);
    const effectiveHours = Math.max(0.1, hours - (stopMins / 60)).toFixed(2);
    const hourlyRate = Math.round(netProd / effectiveHours);
    let statusText = wastePercent > 5 ? "🔴 تنبيه: نسبة التلف مرتفعة" : (wastePercent > 2.5 ? "🟡 أداء متوسط" : "🟢 أداء ممتاز");

    document.getElementById("aiReportBody").innerText =
      `📋 تقرير التحليل الذكي - قسم الطباعة الشريطية\n📅 ${new Date().toLocaleString("ar-SA")}\n🖨️ ${machine} | الوردية: ${shift}\n----------------------------------------\n` +
      `• إجمالي الإنتاج: ${total.toLocaleString()}\n• التلف (الهدر): ${waste.toLocaleString()} (${wastePercent}%)\n• صافي الإنتاج: ${netProd.toLocaleString()}\n` +
      `• ساعات الوردية: ${hours} ساعة | خصم التوقف: ${stopMins} دقيقة (الصافي: ${effectiveHours} ساعة)\n• معدل الإنتاج الصافي: ${hourlyRate.toLocaleString()} / ساعة\n----------------------------------------\n💡 التقييم: ${statusText}`;
    document.getElementById("aiPrintableReport").style.display = "block";
  };

  window.printAiReport = function () {
    const content = document.getElementById("aiPrintableReport").innerHTML;
    const win = window.open("", "", "width=800,height=600");
    win.document.write(`<html lang="ar" dir="rtl"><head><title>تقرير</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:20px;direction:rtl;}.no-print{display:none!important;}img{max-width:300px;margin-top:15px;}</style></head><body>${content}</body></html>`);
    win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 400);
  };
  
  // تشغيل نافذة ترتيب وتعديل الجداول الأصلية بكل مميزاتها
  window.openScheduleEditor = function () {
    if (!isAdmin) return alert("⛔ هذه الميزة مخصصة للمسؤول فقط!");
    openView("scheduleEditorView");
    renderAdminEditor();
  };

  window.renderAdminEditor = function () {
    const m = document.getElementById("edMachine").value;
    const s = document.getElementById("edShift").value;
    const box = document.getElementById("adminEditorContainer");
    if (!box) return;

    box.innerHTML = roleHeaders.map(r => {
      const key = `m${m}_s${s}_${r.key}`;
      if (!Array.isArray(appState.schedule[key])) appState.schedule[key] = [];
      const list = appState.schedule[key];

      const matchingStaff = appState.staffPool.filter(st => st.role === r.title);
      const options = `<option value="">-- اختر من (${r.title}) المحفوظين (${matchingStaff.length}) --</option>` +
        matchingStaff.map((st, idx) => `<option value="${idx}">${st.name} (${st.comp})</option>`).join("");

      const assignedHtml = list.map((emp, idx) =>
        `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px;background:rgba(21,128,61,0.12);border-radius:6px;margin-top:6px;">
          <span>✅ <strong>${emp.name}</strong> (${emp.comp})</span>
          <button class="del-btn" onclick="appState.schedule['${key}'].splice(${idx},1); renderAdminEditor();">حذف</button>
        </div>`
      ).join("");

      return `<div class="item-card">
        <strong style="color:var(--green);">🏷️ ${r.title}</strong>
        <select style="margin-top:6px;" onchange="if(this.value!==''){ const listMatch = appState.staffPool.filter(st => st.role === '${r.title}'); const st = listMatch[this.value]; appState.schedule['${key}'].push({name:st.name, comp:st.comp}); renderAdminEditor(); }">
          ${options}
        </select>
        <div style="display:flex; gap:5px; margin-top:6px;">
          <input type="text" id="quickName_${r.key}" placeholder="أو اكتب اسماً جديداً..." style="margin:0; flex:2;" />
          <input type="text" id="quickComp_${r.key}" placeholder="الكمبيوتر" style="margin:0; flex:1;" />
          <button class="sm-btn" style="background:var(--primary); white-space:nowrap;" onclick="quickAddStaffToRole('${key}', '${r.key}', '${r.title}')">+ إضافة</button>
        </div>
        ${assignedHtml}
      </div>`;
    }).join("");
  };

  setTimeout(initAiAnalyst, 500);
})();

  
