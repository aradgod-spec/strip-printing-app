// ضبط طباعة A4 ومنع تداخل البيانات
const singlePagePrintCss = document.createElement("style");
singlePagePrintCss.innerHTML = `
  @page {
    size: A4 landscape;
    margin: 5mm;
  }
  @media print {
    body * {
      visibility: hidden !important;
    }
    #a4PrintSheet, #a4PrintSheet * {
      visibility: visible !important;
    }
    #a4PrintSheet {
      display: block !important;
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      width: 287mm !important;
      min-width: 287mm !important;
      background: #ffffff !important;
      color: #000000 !important;
      padding: 2mm !important;
      margin: 0 !important;
      box-sizing: border-box !important;
      transform: none !important;
      z-index: 99999 !important;
    }
    #a4PrintSheet table {
      width: 100% !important;
      table-layout: fixed !important;
      border-collapse: collapse !important;
    }
    #a4PrintSheet th, #a4PrintSheet td {
      padding: 2px 1px !important;
      font-size: 6.5pt !important;
      line-height: 1.2 !important;
      overflow: hidden !important;
      word-wrap: break-word !important;
    }
  }
`;
document.head.appendChild(singlePagePrintCss);

// تشغيل مشغل التثبيت الحقيقي sw.js وإظهار زر التثبيت في أعلى الشاشة
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const headerActions = document.querySelector(".header-actions");
  if (headerActions && !document.getElementById("installAppBtn")) {
    const btn = document.createElement("button");
    btn.id = "installAppBtn";
    btn.className = "role-badge";
    btn.style.background = "#15803d";
    btn.innerText = "📲 تثبيت";
    btn.onclick = async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        btn.remove();
      }
    };
    headerActions.prepend(btn);
  }
});
