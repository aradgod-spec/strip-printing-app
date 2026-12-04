function openAdminClean() {
  const correctPin = (typeof appState !== "undefined" && appState.adminPin) ? appState.adminPin : "1234";
  if (!window.isAdmin) {
    const pin = prompt("أدخل الرقم السري للمسؤول:");
    if (pin !== correctPin) {
      if (pin !== null) alert("الرقم السري غير صحيح ❌");
      return;
    }
    window.isAdmin = true;
  }

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) roleBtn.innerText = "مسؤول 🔓";
  const settingsBtn = document.getElementById("settingsBtn");
  if (settingsBtn) settingsBtn.style.display = "inline-block";

  if (typeof openView === "function") {
    openView("adminPanelView");
  }
  if (typeof applyAllUI === "function") applyAllUI();
}

function goHomeClean() {
  if (typeof openView === "function") {
    openView("homeView");
  }
  if (typeof applyAllUI === "function") applyAllUI();
}

window.openAdminView = openAdminClean;

window.addEventListener("load", () => {
  document.querySelectorAll(".circle-item").forEach(el => {
    if (el.innerText.includes("المسؤول")) {
      el.onclick = openAdminClean;
    }
  });

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) {
    roleBtn.onclick = () => {
      if (window.isAdmin) {
        window.isAdmin = false;
        roleBtn.innerText = "موظف 🔒";
        const settingsBtn = document.getElementById("settingsBtn");
        if (settingsBtn) settingsBtn.style.display = "none";
        if (typeof applyAllUI === "function") applyAllUI();
        goHomeClean();
      } else {
        openAdminClean();
      }
    };
  }
});
