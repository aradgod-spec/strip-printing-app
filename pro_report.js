let shiftReportModulePromise;

function loadShiftReportModule() {
  if (!shiftReportModulePromise) {
    shiftReportModulePromise = new Promise((resolve, reject) => {
      const scriptUrl = new URL('./shift_report.js', window.location.href).href;
      const script = document.createElement('script');
      script.src = `${scriptUrl}?v=${Date.now()}`;
      script.onload = () => {
        if (typeof window.openShiftReport !== 'function') {
          reject(new Error('تعذر تحميل شاشة دائرة الإنتاج.'));
          return;
        }
        resolve(window.openShiftReport);
      };
      script.onerror = () => reject(new Error('تعذر تحميل ملفات دائرة الإنتاج.'));
      document.head.appendChild(script);
    });
  }
  return shiftReportModulePromise;
}

window.openShiftReport = function openProductionReport() {
  loadShiftReportModule()
    .then((openReport) => {
      openReport();
    })
    .catch((error) => {
      shiftReportModulePromise = null;
      alert(error.message || 'تعذر فتح دائرة الإنتاج.');
    });
};
