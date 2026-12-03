function renderFeeder() {
  const box = document.getElementById("feederContainer");
  if (!box) return;
  const orders = appState.feederOrders || [];
  box.innerHTML = orders.map((o, i) => `
    <div class="item-card" style="border-right:4px solid ${o.done ? '#15803d' : '#f59e0b'};">
      <div style="display:flex;justify-content:space-between;"><strong>${o.machine}</strong><small>${o.done ? 'مكتمل ✅' : 'مطلوب التجهيز 🔔'}</small></div>
      <div style="margin:4px 0;">الورق: <b>${o.paper}</b> | الكمية: <b>${o.qty}</b></div>
      ${o.note ? `<div style="margin-bottom:4px;">ملاحظة قائد الآلة: ${o.note}</div>` : ""}
      <small style="color:var(--muted);display:block;margin-bottom:6px;">${o.date}</small>
      <button class="sm-btn" style="background:${o.done ? '#64748b' : 'var(--green)'};" onclick="toggleFeederOrder(${i})">
        ${o.done ? 'إعادة للانتظار' : '✅ تأكيد التغذية والتجهيز'}
      </button>
    </div>`).join("") || `<div class="item-card">لا توجد طلبات واردة من قائد الآلة حالياً.</div>`;
}

function toggleFeederOrder(i) {
  appState.feederOrders[i].done = !appState.feederOrders[i].done;
  applyAllUI(); saveToCloud();
}

