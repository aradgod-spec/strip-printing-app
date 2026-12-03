// إصلاح ظهور ورقة الطباعة A4 ومنع تداخل النصوص عند التصدير كـ PDF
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

// تسجيل مشغل التطبيق (PWA) لكي يظهر زر التثبيت في الجوال
if ("serviceWorker" in navigator) {
  const swBlob = new Blob([`self.addEventListener('fetch', function(e) {});`], { type: "application/javascript" });
  navigator.serviceWorker.register(URL.createObjectURL(swBlob)).catch(() => {});
}
