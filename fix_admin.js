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

  // إخفاء الصفحة الرئيسية وجميع النوافذ الأخرى وإظهار لوحة المسؤول فقط
  const home = document.getElementById("homeView");
  if (home) home.style.display = "none";
  document.querySelectorAll(".sub-view").forEach(v => {
    v.classList.remove("active");
    v.style.display = "none";
  });

  const adminView = document.getElementById("adminView");
  if (adminView) {
    adminView.classList.add("active");
    adminView.style.display = "block";
  }

  if (typeof applyAllUI === "function") applyAllUI();
}

function goHomeClean() {
  document.querySelectorAll(".sub-view").forEach(v => {
    v.classList.remove("active");
    v.style.display = "none";
  });
  const home = document.getElementById("homeView");
  if (home) home.style.display = "block";
  if (typeof applyAllUI === "function") applyAllUI();
}

window.openAdminView = openAdminClean;
window.goHome = goHomeClean;

window.addEventListener("load", () => {
  document.querySelectorAll(".circle-item").forEach(el => {
    if (el.innerText.includes("المسؤول")) {
      el.onclick = openAdminClean;
    }
  });

  document.querySelectorAll(".back-btn").forEach(btn => {
    btn.onclick = goHomeClean;
  });

  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) {
    roleBtn.onclick = () => {
      if (window.isAdmin) {
        window.isAdmin = false;
        roleBtn.innerText = "موظف 🔒";
        const settingsBtn = document.getElementById("settingsBtn");
        if (settingsBtn) settingsBtn.style.display = "none";
        goHomeClean();
      } else {
        openAdminClean();
      }
    };
  }
});
