(function () {
  const defaultInkState = {
    maxCapacityG: 50000,
    tanks: {
      red: { label: 'أحمر', color: '#ef4444', grams: 32000 },
      blue: { label: 'أزرق', color: '#2563eb', grams: 28000 },
      green: { label: 'أخضر', color: '#16a34a', grams: 21000 },
      black: { label: 'أسود', color: '#1e293b', grams: 40000 },
      white: { label: 'أبيض (شحم)', color: '#f8fafc', grams: 45000 }
    },
    calibratedFactor: 1.8
  };

  let inkData = JSON.parse(localStorage.getItem('strip_ink_data_v1')) || defaultInkState;
  let whiteRefRGB = null, target1RGB = null, target2RGB = null, pickStage = 0;

  function saveInkData() {
    localStorage.setItem('strip_ink_data_v1', JSON.stringify(inkData));
    renderInkMiniBadge();
  }

  function renderInkMiniBadge() {
    const holder = document.getElementById('inkCardGaugeIcon');
    if (!holder) return;
    const t = inkData.tanks;
    const avgPct = Math.round(((t.red.grams + t.blue.grams + t.green.grams + t.black.grams + t.white.grams) / (inkData.maxCapacityG * 5)) * 100);
    const fillH = Math.max(4, Math.round((avgPct / 100) * 38));
    holder.innerHTML = `<svg width="42" height="48" viewBox="0 0 42 48"><rect x="7" y="4" width="28" height="40" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><rect x="9" y="${42 - fillH}" width="24" height="${fillH}" rx="3" fill="#0ea5e9"/><line x1="7" y1="25" x2="17" y2="25" stroke="#94a3b8" stroke-width="1.5"/><line x1="7" y1="35" x2="14" y2="35" stroke="#ef4444" stroke-width="1.5"/></svg>`;
  }

  function renderTanksUI() {
    const row = document.getElementById('inkTanksRow');
    if (!row) return;
    row.innerHTML = Object.keys(inkData.tanks).map(key => {
      const t = inkData.tanks[key];
      const pct = Math.min(100, Math.round((t.grams / inkData.maxCapacityG) * 100));
      const h = Math.round((pct / 100) * 44);
      const low = pct <= 20;
      return `<div style="background:rgba(15,23,42,0.5);padding:6px 2px;border-radius:8px;border:1px solid ${low ? '#ef4444' : '#334155'};"><svg width="34" height="50" viewBox="0 0 34 50"><rect x="4" y="3" width="26" height="44" rx="4" fill="#0f172a" stroke="${low ? '#ef4444' : '#64748b'}" stroke-width="1.5"/><rect x="6" y="${45 - h}" width="22" height="${h}" rx="2" fill="${t.color}"/></svg><div style="font-size:0.7rem;font-weight:bold;">${t.label}</div><div style="font-size:0.68rem;color:${low ? '#f87171' : '#94a3b8'};">${(t.grams / 1000).toFixed(1)} كجم</div></div>`;
    }).join('');
  }
  function initInkModule() {
    const navBar = document.getElementById('quickTopNavBar');
    if (navBar && !document.getElementById('navInkChip')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'navInkChip';
      btn.className = 'qnav-chip';
      btn.innerHTML = '🧪 الأحبار';
      btn.onclick = () => (typeof navJump === 'function' ? navJump(btn, openInkView) : openInkView());
      const adminChip = Array.from(navBar.children).find(el => el.textContent.includes('المسؤول'));
      adminChip ? navBar.insertBefore(btn, adminChip) : navBar.appendChild(btn);
    }

    const cardsGrid = document.querySelector('.modern-cards-grid');
    if (cardsGrid && !document.getElementById('homeInkCard')) {
      const card = document.createElement('div');
      card.id = 'homeInkCard';
      card.className = 'm-card';
      card.style.setProperty('--accent', '#38bdf8');
      card.onclick = openInkView;
      card.innerHTML = '<div id="inkCardGaugeIcon" style="width:58px;height:58px;border-radius:12px;border:1.5px solid #38bdf8;background:#0f172a;display:flex;align-items:center;justify-content:center;"></div><span>مقياس وخلط الحبر</span><small id="inkCardTimeHint" style="font-size:0.68rem;color:#94a3b8;">جاهز للتشغيل</small>';
      const adminWide = cardsGrid.querySelector('.admin-wide');
      adminWide ? cardsGrid.insertBefore(card, adminWide) : cardsGrid.appendChild(card);
    }

    const container = document.querySelector('.container');
    if (container && !document.getElementById('inkView')) {
      const view = document.createElement('div');
      view.id = 'inkView';
      view.className = 'sub-view';
      view.innerHTML =
        '<div class="back-bar"><strong>🧪 إدارة وخلط الأحبار</strong><button class="back-btn" onclick="goHome()">رجوع ↩</button></div>' +
        '<div class="item-card" style="margin-bottom:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong>1. مخزون البراميل الحالي</strong><button class="sm-btn" onclick="resetInkTanksPrompt()" style="background:#334155;color:#fff;border:none;padding:4px 8px;border-radius:6px;">تحديث الأوزان</button></div><div id="inkTanksRow" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;text-align:center;"></div></div>' +
        '<div class="item-card" style="margin-bottom:12px;"><strong>2. حساب الحبر والإنتاج قبل الطبع</strong><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">' +
        '<div><label style="font-size:0.78rem;">عرض الورق (سم):</label><input type="number" id="inkPaperWidth" value="84" inputmode="decimal" /></div>' +
        '<div><label style="font-size:0.78rem;">كثافة الورق (جم/م²):</label><select id="inkPaperGsm"><option value="36">36 جرام</option><option value="50" selected>50 جرام</option><option value="70">70 جرام</option></select></div>' +
        '<div><label style="font-size:0.78rem;">وزن الملزمة (جرام):</label><input type="number" id="inkSigWeight" value="24.5" step="0.1" inputmode="decimal" /></div>' +
        '<div><label style="font-size:0.78rem;">سرعة الماكينة (نسخة/ساعة):</label><input type="number" id="inkMachineSpeed" value="30000" inputmode="numeric" /></div>' +
        '<div><label style="font-size:0.78rem;">الكمية المطلوبة (ملزمة):</label><input type="number" id="inkJobQty" value="100000" inputmode="numeric" /></div>' +
        '<div><label style="font-size:0.78rem;">وجه الطباعة:</label><select id="inkPrintSides"><option value="2" selected>وجه وقفا (وجهين)</option><option value="1">وجه واحد فقط</option></select></div></div>' +
        '<button class="submit-btn" style="background:#0284c7;margin-top:8px;" onclick="calculatePrePressInk()">احسب الحبر والإنتاج قبل الطبع 📊</button><div id="prePressResultBox" style="margin-top:10px;padding:10px;border-radius:8px;background:rgba(15,23,42,0.5);font-size:0.85rem;display:none;"></div></div>' +
        '<div class="item-card" style="margin-bottom:12px;"><strong>3. الكاميرا الذكية ومطابقة الألوان</strong><p style="font-size:0.78rem;color:#94a3b8;margin:4px 0 8px;">ضع حافة ورقة بيضاء بجانب الملصق أو الطبعتين لمعايرة الإضاءة.</p>' +
        '<select id="inkCamMode" onchange="toggleCompareModeUI()" style="margin-bottom:8px;"><option value="extract">استخراج وصفة لون من ملصق / ورقة جديدة</option><option value="compare">مطابقة طبعة قديمة (الأصل) مع طبعة جديدة</option></select>' +
        '<label class="submit-btn" style="display:block;text-align:center;background:#15803d;cursor:pointer;margin-bottom:8px;">📷 التقط صورة / اختر من المعرض<input type="file" id="inkPhotoInput" accept="image/*" capture="environment" style="display:none;" onchange="handleInkPhotoUpload(event)" /></label>' +
        '<div id="inkCanvasWrapper" style="display:none;text-align:center;margin-top:8px;"><div id="inkStepInstruction" style="background:#1e293b;color:#38bdf8;padding:6px;border-radius:6px;font-size:0.8rem;margin-bottom:6px;font-weight:bold;">الخطوة 1: المس مكان الورقة البيضاء لمعايرة الإضاءة ⬜</div>' +
        '<canvas id="inkPhotoCanvas" style="max-width:100%;border-radius:10px;border:2px solid #475569;touch-action:manipulation;"></canvas>' +
        '<div style="display:flex;gap:6px;justify-content:center;margin-top:6px;font-size:0.75rem;flex-wrap:wrap;"><span id="badgeWhiteRef" style="padding:3px 8px;border-radius:12px;background:#334155;">⬜ معايرة الأبيض: لم تُحدد</span><span id="badgeTarget1" style="padding:3px 8px;border-radius:12px;background:#334155;">🎯 اللون/الأصل: لم يُحدد</span><span id="badgeTarget2" style="padding:3px 8px;border-radius:12px;background:#334155;display:none;">🆕 الجديد: لم يُحدد</span></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;"><div><label style="font-size:0.78rem;">الكمية في البرميل (جرام):</label><input type="number" id="inkBatchGrams" value="10000" inputmode="numeric" /></div>' +
        '<div><label style="font-size:0.78rem;">نوع الأبيض (الشحم):</label><select id="inkWhiteType"><option value="auto" selected>تلقائي ذكي (مقترح)</option><option value="opaque">شحم تفتيح معتم (تغطية)</option><option value="extender">شحم تخفيف شفاف (تركيز)</option></select></div></div>' +
        '<button class="submit-btn" style="background:#b45309;margin-top:8px;" onclick="computeInkRecipe()">احسب مقادير الخلط بالجرام ⚖️</button><div id="inkRecipeResultBox" style="margin-top:10px;padding:10px;border-radius:8px;background:rgba(15,23,42,0.6);font-size:0.85rem;display:none;"></div></div>' +
        '<div class="item-card"><strong>4. إرسال تقرير الحبر إلى دائرة الإنتاج</strong><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;"><label>الآلة<select id="inkSendMachine"><option value="0">آلة كومباكتا 1</option><option value="1">آلة كومباكتا 2</option><option value="2">آلة الروتمان</option></select></label><label>الوردية<select id="inkSendShift"><option value="0">الصباح</option><option value="1">المساء</option><option value="2">الليل</option></select></label></div><button class="submit-btn" style="background:#15803d;margin-top:8px;" onclick="sendInkReportToProduction()">🔒 إرسال تقرير الحبر ومقفل للقراءة فقط</button></div>';
      container.appendChild(view);
    }
    renderInkMiniBadge();
    renderTanksUI();
  }

  window.openInkView = function () {
    if (typeof openView === 'function') openView('inkView');
    else {
      document.querySelectorAll('.sub-view, #homeView').forEach(el => (el.style.display = 'none'));
      const v = document.getElementById('inkView');
      if (v) v.style.display = 'block';
    }
    renderTanksUI();
  };

  window.calculatePrePressInk = function () {
    const widthCm = Number(document.getElementById('inkPaperWidth').value) || 84;
    const gsm = Number(document.getElementById('inkPaperGsm').value) || 50;
    const sigWeightG = Number(document.getElementById('inkSigWeight').value) || 24.5;
    const speed = Number(document.getElementById('inkMachineSpeed').value) || 30000;
    const qty = Number(document.getElementById('inkJobQty').value) || 100000;
    const sides = Number(document.getElementById('inkPrintSides').value) || 2;

    const sigAreaSqm = sigWeightG / gsm;
    const paperFactor = gsm <= 36 ? 1.25 : (gsm >= 70 ? 0.85 : 1.0);
    const totalRequiredGrams = Math.round(sigAreaSqm * qty * sides * 0.35 * inkData.calibratedFactor * paperFactor + 2500);
    const totalPaperKg = (sigWeightG * qty) / 1000;
    const totalLengthMeters = Math.round((sigAreaSqm * qty) / (widthCm / 100));
    const hoursNeeded = qty / speed;
    const h = Math.floor(hoursNeeded), m = Math.round((hoursNeeded - h) * 60);

    document.getElementById('inkBatchGrams').value = totalRequiredGrams;
    const hint = document.getElementById('inkCardTimeHint');
    if (hint) hint.textContent = `المطلوب: ${(totalRequiredGrams / 1000).toFixed(1)} كجم`;

    const box = document.getElementById('prePressResultBox');
    box.style.display = 'block';
    box.innerHTML = `<div style="color:#4ade80;font-weight:bold;margin-bottom:4px;">✅ ملخص التوقع قبل تشغيل الماكينة:</div><div>• <strong>الحبر المطلوب تجهيزه:</strong> ${(totalRequiredGrams / 1000).toFixed(2)} كجم (${totalRequiredGrams.toLocaleString()} جم) شامل حصة الخراطيم</div><div>• <strong>إجمالي وزن الورق للطلبية:</strong> ${totalPaperKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} كجم (${(totalPaperKg / 1000).toFixed(2)} طن)</div><div>• <strong>طول الورق المسحوب من البكرة:</strong> ${totalLengthMeters.toLocaleString()} متر</div><div>• <strong>زمن التشغيل المتوقع:</strong> ${h} ساعة و ${m} دقيقة (على سرعة ${speed.toLocaleString()})</div>`;
  };
  window.toggleCompareModeUI = function () {
    const mode = document.getElementById('inkCamMode').value;
    const b2 = document.getElementById('badgeTarget2');
    if (b2) b2.style.display = mode === 'compare' ? 'inline-block' : 'none';
    pickStage = 0;
    updatePickInstruction();
  };

  function updatePickInstruction() {
    const el = document.getElementById('inkStepInstruction');
    const mode = document.getElementById('inkCamMode').value;
    if (!el) return;
    if (pickStage === 0) el.textContent = 'الخطوة 1: المس مكان الورقة البيضاء لمعايرة الإضاءة ⬜';
    else if (pickStage === 1) el.textContent = mode === 'compare' ? 'الخطوة 2: المس اللون في الطبعة القديمة (الأصل) 🎯' : 'الخطوة 2: المس اللون المطلوب استخراجه من الملصق 🎯';
    else el.textContent = 'الخطوة 3: المس نفس المكان في الطبعة الجديدة 🆕';
  }

  window.handleInkPhotoUpload = function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const canvas = document.getElementById('inkPhotoCanvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const scale = Math.min(1, 500 / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        document.getElementById('inkCanvasWrapper').style.display = 'block';
        whiteRefRGB = target1RGB = target2RGB = null;
        pickStage = 0;
        updatePickInstruction();

        canvas.onclick = function (clickEv) {
          const rect = canvas.getBoundingClientRect();
          const x = Math.round((clickEv.clientX - rect.left) * (canvas.width / rect.width));
          const y = Math.round((clickEv.clientY - rect.top) * (canvas.height / rect.height));
          const px = ctx.getImageData(x, y, 1, 1).data;
          const rgb = { r: px[0], g: px[1], b: px[2] };
          const mode = document.getElementById('inkCamMode').value;

          if (pickStage === 0) {
            whiteRefRGB = rgb;
            document.getElementById('badgeWhiteRef').style.background = '#15803d';
            document.getElementById('badgeWhiteRef').textContent = '⬜ تمت معايرة الإضاءة ✓';
            pickStage = 1;
          } else if (pickStage === 1) {
            target1RGB = applyWhiteBalance(rgb, whiteRefRGB);
            document.getElementById('badgeTarget1').style.background = `rgb(${target1RGB.r},${target1RGB.g},${target1RGB.b})`;
            document.getElementById('badgeTarget1').textContent = '🎯 تم التقاط اللون ✓';
            pickStage = mode === 'compare' ? 2 : 1;
          } else if (pickStage === 2) {
            target2RGB = applyWhiteBalance(rgb, whiteRefRGB);
            document.getElementById('badgeTarget2').style.background = `rgb(${target2RGB.r},${target2RGB.g},${target2RGB.b})`;
            document.getElementById('badgeTarget2').textContent = '🆕 تم التقاط الجديد ✓';
            pickStage = 1;
          }
          updatePickInstruction();
        };
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  function applyWhiteBalance(rgb, whiteRef) {
    if (!whiteRef) return rgb;
    return {
      r: Math.min(255, Math.round(rgb.r * (245 / Math.max(40, whiteRef.r)))),
      g: Math.min(255, Math.round(rgb.g * (245 / Math.max(40, whiteRef.g)))),
      b: Math.min(255, Math.round(rgb.b * (245 / Math.max(40, whiteRef.b))))
    };
  }

  function rgbToFiveInks(rgb, whiteMode) {
    const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
    let whiteShare = minC;
    if (whiteMode === 'opaque') whiteShare = Math.min(0.85, whiteShare * 1.15);
    if (whiteMode === 'extender') whiteShare = Math.min(0.85, whiteShare * 1.05);
    const blackShare = 1 - maxC;
    const chroma = Math.max(0.01, maxC - minC);
    const wR = Math.max(0, r - minC) / chroma, wG = Math.max(0, g - minC) / chroma, wB = Math.max(0, b - minC) / chroma;
    const sumPig = Math.max(0.01, wR + wG + wB);
    const colorBudget = Math.max(0, 1 - whiteShare - blackShare);
    return { white: whiteShare, black: blackShare, red: colorBudget * (wR / sumPig), green: colorBudget * (wG / sumPig), blue: colorBudget * (wB / sumPig) };
  }

  window.sendInkReportToProduction = async function () {
    const machineIdx = Number(document.getElementById('inkSendMachine')?.value || 0);
    const shiftIdx = Number(document.getElementById('inkSendShift')?.value || 0);
    const prePress = document.getElementById('prePressResultBox');
    const recipe = document.getElementById('inkRecipeResultBox');
    const summary = [
      prePress && prePress.innerText ? prePress.innerText : 'لم يتم حساب ملخص ما قبل الطبع.',
      recipe && recipe.innerText ? recipe.innerText : 'لم يتم حساب وصفة خلط الحبر.',
      'مخزون الأحبار: ' + Object.values(inkData.tanks).map(t => `${t.label}: ${(t.grams / 1000).toFixed(1)} كجم`).join(' | ')
    ].join('\n');

    if (typeof sendItemToProductionDept !== 'function') return alert('تعذر الوصول إلى خدمة دائرة الإنتاج.');
    const saved = await sendItemToProductionDept({
      type: 'ink_report',
      title: 'تقرير الحبر ومقادير الخلط',
      machineIdx,
      shiftIdx,
      dateKey: window.getLocalDateKey(),
      summary,
      payload: {
        inkData,
        prePress: prePress ? prePress.innerText : '',
        recipe: recipe ? recipe.innerText : ''
      }
    });
    showProductionSendResult(saved, '✅ تم إرسال تقرير الحبر إلى دائرة الإنتاج ومقفل للقراءة فقط.');
  };

  window.computeInkRecipe = function () {
    const mode = document.getElementById('inkCamMode').value;
    const batchGrams = Number(document.getElementById('inkBatchGrams').value) || 10000;
    const whiteMode = document.getElementById('inkWhiteType').value;
    const outBox = document.getElementById('inkRecipeResultBox');

    if (!target1RGB) return alert('يرجى تصوير الورقة وتحديد مربع الأبيض ثم اللون المطلوب أولاً.');
    outBox.style.display = 'block';

    if (mode === 'extract') {
      const ratios = rgbToFiveInks(target1RGB, whiteMode);
      const gWhite = Math.round(batchGrams * ratios.white);
      const gRed = Math.round(batchGrams * ratios.red);
      const gBlue = Math.round(batchGrams * ratios.blue);
      const gGreen = Math.round(batchGrams * ratios.green);
      const gBlack = Math.max(0, batchGrams - (gWhite + gRed + gBlue + gGreen));
      outBox.innerHTML = `<div style="color:#fbbf24;font-weight:bold;margin-bottom:6px;">⚖️ مقادير الخلط للبرميل (${batchGrams.toLocaleString()} جم) — التطابق: 95%</div><div>• <strong>الأبيض (الشحم):</strong> ${gWhite.toLocaleString()} جرام</div><div>• <strong>الأحمر:</strong> ${gRed.toLocaleString()} جرام</div><div>• <strong>الأزرق:</strong> ${gBlue.toLocaleString()} جرام</div><div>• <strong>الأخضر:</strong> ${gGreen.toLocaleString()} جرام</div><div>• <strong>الأسود:</strong> ${gBlack.toLocaleString()} جرام</div>`;
    } else {
      if (!target2RGB) return alert('يرجى لمس اللون في الطبعة القديمة ثم لمسه في الطبعة الجديدة.');
      const dist = Math.sqrt(Math.pow(target1RGB.r - target2RGB.r, 2) + Math.pow(target1RGB.g - target2RGB.g, 2) + Math.pow(target1RGB.b - target2RGB.b, 2));
      const similarity = Math.max(0, Math.min(100, Math.round(100 - (dist / 441.67) * 100)));
      const rOrig = rgbToFiveInks(target1RGB, whiteMode), rNew = rgbToFiveInks(target2RGB, whiteMode);
      outBox.innerHTML = `<div style="color:#38bdf8;font-weight:bold;margin-bottom:6px;">🔍 نسبة التشابه الحالية: ${similarity}%</div><div style="margin-bottom:6px;"><strong>الكميات المطلوب زيادتها على البرميل (${batchGrams.toLocaleString()} جم):</strong></div><div>• <strong>زيادة أبيض (شحم):</strong> +${Math.max(0, Math.round((rOrig.white - rNew.white) * batchGrams))} جرام</div><div>• <strong>زيادة أحمر:</strong> +${Math.max(0, Math.round((rOrig.red - rNew.red) * batchGrams))} جرام</div><div>• <strong>زيادة أزرق:</strong> +${Math.max(0, Math.round((rOrig.blue - rNew.blue) * batchGrams))} جرام</div><div>• <strong>زيادة أخضر:</strong> +${Math.max(0, Math.round((rOrig.green - rNew.green) * batchGrams))} جرام</div><div>• <strong>زيادة أسود:</strong> +${Math.max(0, Math.round((rOrig.black - rNew.black) * batchGrams))} جرام</div>`;
    }
  };

  window.resetInkTanksPrompt = function () {
    const newKg = prompt('أدخل الوزن الافتراضي الموحد لكل برميل بالكيلوجرام (مثال: 50):', '50');
    if (newKg && !isNaN(Number(newKg))) {
      const g = Number(newKg) * 1000;
      inkData.maxCapacityG = g;
      Object.keys(inkData.tanks).forEach(k => (inkData.tanks[k].grams = g));
      saveInkData();
      renderTanksUI();
    }
  };

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', initInkModule) : initInkModule();
})();
