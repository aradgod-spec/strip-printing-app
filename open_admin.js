window.launchAdmin = function () {
  const validPin = (typeof appState !== "undefined" && appState.adminPin) ? appState.adminPin : "1234";
  if (!window.isAdmin) {
    const pin = prompt("أدخل الرقم السري للمسؤول:");
    if (pin === null) return;
    if (pin.trim() !== String(validPin).trim()) {
      alert("الرقم السري غير صحيح ❌");
      return;
    }
    window.isAdmin = true;
  }

  const rb = document.getElementById("roleBtn");
  if (rb) rb.innerText = "مسؤول 🔓";
  const sb = document.getElementById("settingsBtn");
  if (sb) sb.style.display = "inline-block";

  if (typeof buildMasterAdminScreen === "function") {
    buildMasterAdminScreen();
    switchScreen("masterAdminScreen");
    return;
  }

  const home = document.getElementById("homeView");
  if (home) home.style.display = "none";
  document.querySelectorAll(".sub-view").forEach(v => { v.style.display = "none"; v.classList.remove("active"); });
  const panel = document.getElementById("adminPanelView") || document.getElementById("adminView");
  if (panel) {
    panel.classList.add("active");
    panel.style.display = "block";
  }
  if (typeof applyAllUI === "function") applyAllUI();
};

window.openAdminView = window.launchAdmin;

document.addEventListener("click", function (e) {
  const item = e.target.closest(".circle-item, #roleBtn");
  if (!item) return;
  if (item.id === "roleBtn" || item.innerText.includes("المسؤول")) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (item.id === "roleBtn" && window.isAdmin) {
      window.isAdmin = false;
      item.innerText = "موظف 🔒";
      if (typeof goHome === "function") goHome();
    } else {
      window.launchAdmin();
    }
  }
}, true);

