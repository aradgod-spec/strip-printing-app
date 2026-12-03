const singlePagePrintCss = document.createElement("style");
singlePagePrintCss.innerHTML = `
  @page {
    size: A4 landscape;
    margin: 5mm;
  }
  @media print {
    html, body {
      width: 287mm !important;
      min-width: 287mm !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #fff !important;
      zoom: 1 !important;
    }
    #a4PrintSheet {
      position: static !important;
      width: 287mm !important;
      min-width: 287mm !important;
      margin: 0 auto !important;
      padding: 2mm !important;
      box-sizing: border-box !important;
      transform: none !important;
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

if ("serviceWorker" in navigator) {
  const swBlob = new Blob([`self.addEventListener('fetch', function(e) {});`], { type: "application/javascript" });
  navigator.serviceWorker.register(URL.createObjectURL(swBlob)).catch(() => {});
}

