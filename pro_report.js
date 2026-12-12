// The production report module exists separately, but index.html currently loads
// this file instead of shift_report.js. Load the real module on demand and expose
// a stable navigation function to both the production icon and the top nav button.
let shiftReportModulePromise;

function loadShiftReportModule() {
  if (!shiftReportModulePromise) {
    shiftReportModulePromise = new Promise((resolve, reject) => {
      const currentScript = document.currentScript;
      const scriptUrl = currentScript?.src
        ? new URL('./shift_report.js', currentScript.src).href
        : new URL('./shift_report.js', window.location.href).href;
      const script = document.createElement('script');
      script.src = `${scriptUrl}?v=production-report-fix`;
      script.onload = () => {
        const openReport = window.openShiftReport;
        if (typeof openReport !== 'function') {
          reject(new Error('تعذر تحميل شاشة دائرة الإنتاج.'));
          return;
        }
        resolve(openReport);
      };
      script.onerror = () => reject(new Error('تعذر تحميل ملفات دائرة الإنتاج. تحقق من اتصال الإنترنت ثم أعد المحاولة.'));
      document.head.appendChild(script);
    });
  }
  return shiftReportModulePromise;
}

window.openShiftReport = function openProductionReport() {
  loadShiftReportModule()
    .then((openReport) => {
      // Restore this proxy after the loaded file's function declaration replaces it.
      window.openShiftReport = openProductionReport;
      openReport();
    })
    .catch((error) => {
      shiftReportModulePromise = null;
      window.alert(error.message || 'تعذر فتح دائرة الإنتاج.');
    });
};
