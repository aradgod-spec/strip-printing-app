window.goHome = function () {
  document.querySelectorAll(".sub-view").forEach(v => { v.classList.remove("active"); v.style.display = "none"; });
  const h = document.getElementById("homeView");
  if (h) { h.classList.remove("hidden"); h.style.display = "block"; }
};

window.launchAdmin = async function () {
  if (!window.isAdmin) {
    const pin = prompt("أدخل الرقم السري للمسؤول:");
    if (pin === null) return;
    if (typeof checkServerAdminPin !== "function" || !(await checkServerAdminPin(pin.trim()))) {
      alert("الرقم السري غير صحيح ❌");
      return;
    }
    window.isAdmin = true;
    if (typeof adminSessionVerified !== "undefined") adminSessionVerified = true;
  }
  const rb = document.getElementById("roleBtn");
  if (rb) rb.innerText = "مسؤول 🔓";
  const h = document.getElementById("homeView");
  if (h) h.style.display = "none";
  document.querySelectorAll(".sub-view").forEach(v => { v.classList.remove("active"); v.style.display = "none"; });
  const p = document.getElementById("adminPanelView") || document.getElementById("adminView");
  if (p) { p.classList.add("active"); p.style.display = "block"; }
};

document.addEventListener("click", function (e) {
  const btn = e.target.closest("button, .circle-item");
  if (!btn) return;
  const txt = btn.innerText || "";

  if (btn.id === "roleBtn" || txt.includes("المسؤول")) {
    e.preventDefault(); e.stopImmediatePropagation();
    if (btn.id === "roleBtn" && window.isAdmin) { window.isAdmin = false; btn.innerText = "موظف 🔒"; window.goHome(); }
    else { window.launchAdmin(); }
  } else if (txt.includes("رجوع")) {
    e.preventDefault(); window.goHome();
  } else if (txt.includes("سجل الموظفين")) {
    e.preventDefault();
    if (typeof openEmployeesModal === "function") openEmployeesModal();
    else { window.goHome(); alert("اختر الآلة والوردية من الجدول لإضافة وحذف الموظفين"); }
  } else if (txt.includes("الإعدادات") || txt.includes("الرقم السري")) {
    e.preventDefault();
    if (typeof changePin === "function") changePin();
  } else if (txt.includes("إرسال تقرير")) {
    e.preventDefault();
    if (typeof openShiftReport === "function") openShiftReport();
  }
}, true);
