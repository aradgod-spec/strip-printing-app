let shiftReportModulePromise;

function loadShiftReportModule() {
  if (!shiftReportModulePromise) {
    shiftReportModulePromise = new Promise((resolve, reject) => {
      const scriptUrl = new URL('./shift_report.js', window.location.href).href;
      const script = document.createElement('script');
      script.src = `${scriptUrl}?v=${Date.now()}`;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('تعذر تحميل ملفات دائرة الإنتاج.'));
      document.head.appendChild(script);
    });
  }
  return shiftReportModulePromise;
}

// تحميل ملف الدفتر والورقة الرسمية تلقائياً فور فتح التطبيق
loadShiftReportModule();

window.openShiftReport = function () {
  loadShiftReportModule().then(() => {
    if (typeof window.renderProductionDeptNotebook === 'function') {
      window.isLeaderOfficialSheetMode = false;
      fbState.viewMode = "summary";
      if (typeof openView === "function") openView("shiftReportView");
      window.renderProductionDeptNotebook();
    }
  });
};

window.openLeaderOfficial8HourSheet = function () {
  loadShiftReportModule().then(() => {
    const m = Number(document.getElementById("ldMachine")?.value || 0);
    const s = Number(document.getElementById("ldShift")?.value || 0);
    window.isLeaderOfficialSheetMode = true;
    if (typeof openView === "function") openView("shiftReportView");
    const box = document.getElementById("shiftReportContainer");
    if (box && typeof window.renderShiftReportForm === "function") {
      window.renderShiftReportForm(box, m, s, null, false);
      if (typeof window.restoreQuarterUpdateDraft === "function") window.restoreQuarterUpdateDraft();
    }
  });
};
