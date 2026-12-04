// إصلاح فتح أيقونة المسؤول وطلب الرقم السري فوراً
function forceOpenAdmin() {
  const pin = prompt("أدخل الرقم السري للمسؤول:");
  const correctPin = (typeof appState !== "undefined" && appState.adminPin) ? appState.adminPin : "1234";
  if (pin === correctPin) {
    window.isAdmin = true;
    const roleBtn = document.getElementById("roleBtn");
    if (roleBtn) roleBtn.innerText = "مسؤول 🔓";
    if (typeof applyAllUI === "function") applyAllUI();
    if (typeof openView === "function") {
      openView("adminView");
    } else {
      document.querySelectorAll(".sub-view").forEach(v => v.classList.remove("active"));
      const av = document.getElementById("adminView");
      if (av) av.classList.add("active");
    }
  } else if (pin !== null) {
    alert("الرقم السري غير صحيح ❌");
  }
}

window.openAdminView = forceOpenAdmin;

window.addEventListener("DOMContentLoaded", () => {
  // ربط أيقونة المسؤول الدائرية
  document.querySelectorAll(".circle-item").forEach(el => {
    if (el.innerText.includes("المسؤول")) {
      el.setAttribute("onclick", "forceOpenAdmin()");
      el.onclick = forceOpenAdmin;
    }
  });

  // ربط زر (موظف 🔒) في أعلى الشاشة
  const roleBtn = document.getElementById("roleBtn");
  if (roleBtn) {
    roleBtn.onclick = () => {
      if (window.isAdmin) {
        window.isAdmin = false;
        roleBtn.innerText = "موظف 🔒";
        if (typeof applyAllUI === "function") applyAllUI();
        if (typeof goHome === "function") goHome();
      } else {
        forceOpenAdmin();
      }
    };
  }
});

