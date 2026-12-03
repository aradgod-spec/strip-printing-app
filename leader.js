function renderLeader() {
  const box = document.getElementById("leaderContainer");
  if (!box) return;
  const orders = appState.feederOrders || [];
  box.innerHTML = `
    <select id="ldrMachine">
      <option value="آلة كومباكتا 1">آلة كومباكتا 1</option>
      <option value="آلة كومباكتا 2">آلة كومباكتا 2</option>
      <option value="آلة الروتمان">آلة الروتمان</option>
    </select>
    <input type="text" id="ldrPaper" placeholder="نوع الورق / المقاس المطلوب..." />
    <input type="text" id="ldrQty" placeholder="الكمية أو عدد البكرات..." />
    <textarea id="ldrNote" rows="2" placeholder="ملاحظات إضافية لوحدة التغذية..."></textarea>
    <button class="submit-btn" onclick="sendToFeeder()">📤 إرسال الطلب إلى وحدة التغذية</button>
    <div style="font-weight:700;font-size:0.8rem;margin:8px 0;">الطلبات المرسلة لوحدة التغذية:</div>
    ${orders.map(o => `
      <div class="item-card" style="border-right:4px solid ${o.done ? '#15803d' : '#1e3a8a'};">
        <div style="display:flex;justify-content:space-between;"><strong>${o.machine}</strong><small>${o.done ? 'تم التجهيز ✅' : 'بانتظار التغذية ⏳'}</small></div>
        <div>الورق: <b>${o.paper}</b> | الكمية: <b>${o.qty}</b></div>
        ${o.note ? `<div>ملاحظة: ${o.note}</div>` : ""}
        <small style="color:var(--muted);">${o.date}</small>
      </div>`).join("") || `<div class="item-card">لا توجد طلبات مرسلة حالياً.</div>`}
  `;
}

function sendToFeeder() {
  const machine = document.getElementById("ldrMachine").value;
  const paper = document.getElementById("ldrPaper").value.trim();
  const qty = document.getElementById("ldrQty").value.trim();
  const note = document.getElementById("ldrNote").value.trim();
  if (!paper && !qty) return alert("اكتب نوع الورق أو الكمية المطلوبة");
  if (!appState.feederOrders) appState.feederOrders = [];
  appState.feederOrders.unshift({ machine, paper: paper || "—", qty: qty || "—", note, done: false, date: new Date().toLocaleString("ar-SA") });
  applyAllUI(); saveToCloud();
}

