// 1. ضبط طباعة A4 ومنع تداخل البيانات
const singlePagePrintCss = document.createElement("style");
singlePagePrintCss.innerHTML = `
  @page { size: A4 landscape; margin: 5mm; }
  @media print {
    body * { visibility: hidden !important; }
    #a4PrintSheet, #a4PrintSheet * { visibility: visible !important; }
    #a4PrintSheet {
      display: block !important; position: absolute !important;
      top: 0 !important; left: 0 !important; right: 0 !important;
      width: 287mm !important; min-width: 287mm !important;
      background: #ffffff !important; color: #000000 !important;
      padding: 2mm !important; margin: 0 !important;
      box-sizing: border-box !important; transform: none !important; z-index: 99999 !important;
    }
    #a4PrintSheet table { width: 100% !important; table-layout: fixed !important; border-collapse: collapse !important; }
    #a4PrintSheet th, #a4PrintSheet td { padding: 2px 1px !important; font-size: 6.5pt !important; line-height: 1.2 !important; overflow: hidden !important; word-wrap: break-word !important; }
  }
`;
document.head.appendChild(singlePagePrintCss);

// 2. توليد أيقونة PNG حقيقية وتفعيل التثبيت الفوري في Chrome بدون أخطاء
(function setupInstantPWA() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#1e3a8a";
  ctx.fillRect(0, 0, 512, 512);
  ctx.font = "260px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🖨️", 256, 270);
  const pngIconUrl = canvas.toDataURL("image/png");

  const manifestObj = {
    name: "قسم الطباعة الشريطية",
    short_name: "الطباعة الشريطية",
    start_url: location.origin + "/",
    scope: location.origin + "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#1e3a8a",
    icons: [
      { src: pngIconUrl, sizes: "192x192", type: "image/png" },
      { src: pngIconUrl, sizes: "512x512", type: "image/png" }
    ]
  };

  const manifestBlob = new Blob([JSON.stringify(manifestObj)], { type: "application/manifest+json" });
  const oldLink = document.querySelector('link[rel="manifest"]');
  if (oldLink) oldLink.remove();
  const link = document.createElement("link");
  link.rel = "manifest";
  link.href = URL.createObjectURL(manifestBlob);
  document.head.appendChild(link);

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
})();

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
