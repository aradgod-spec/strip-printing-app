const AI_GITHUB_REPO = "strip-printing-app";

function getAiConfig() {
  try { return JSON.parse(localStorage.getItem("ai_agent_cfg") || "{}"); }
  catch (e) { return {}; }
}

function saveAiConfig(cfg) {
  localStorage.setItem("ai_agent_cfg", JSON.stringify(cfg));
}

function openAiAnalystModal() {
  let modal = document.getElementById("aiAgentModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "aiAgentModal";
    modal.className = "sub-view";
    (document.querySelector(".container") || document.body).appendChild(modal);
  }
  const cfg = getAiConfig();
  modal.innerHTML = `
    <div class="back-bar">
      <strong>🤖 المساعد البرمجي والإداري الذكي</strong>
      <button class="back-btn" onclick="goHome()">رجوع ↩</button>
    </div>
    <details class="item-card" style="border-right:4px solid #7c3aed; margin-bottom:8px;" ${(!cfg.apiKey || !cfg.ghUser) ? "open" : ""}>
      <summary style="font-weight:bold; color:#7c3aed; cursor:pointer;">⚙️ إعدادات الربط (مفتاح AI + صلاحية GitHub)</summary>
      <div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">
        <input type="text" id="aiCfgGhUser" value="${cfg.ghUser || "aradgod-spec"}" placeholder="اسم مستخدم GitHub" />
        <input type="password" id="aiCfgGhToken" value="${cfg.ghToken || ""}" placeholder="رمز GitHub Token" />
        <input type="password" id="aiCfgApiKey" value="${cfg.apiKey || ""}" placeholder="مفتاح Gemini API Key" />
        <button type="button" class="sm-btn" style="background:#7c3aed; padding:8px;" onclick="saveAiAgentSettings()">💾 حفظ إعدادات الصلاحيات</button>
      </div>
    </details>
    <div id="aiChatHistory" class="item-card" style="height:300px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; background:#0f172a; color:#f8fafc; padding:10px;">
      <div style="background:#1e293b; padding:8px; border-radius:8px; border-right:3px solid #4ade80; font-size:0.82rem;">
        👋 أهلاً بك! أنا أرى المتصفح والبيانات وملفات GitHub.<br>اطلب مني: تلخيص الإنتاج، تعديل الإعدادات، أو صيانة أي ملف!
      </div>
    </div>
    <div style="display:flex; gap:5px; overflow-x:auto; margin:6px 0;">
      <button type="button" class="sm-btn" style="background:#1e3a8a; white-space:nowrap;" onclick="sendQuickAiPrompt('لخّص لي تقارير الإنتاج والتلف الحالية')">📊 تلخيص الإنتاج</button>
      <button type="button" class="sm-btn" style="background:#b45309; white-space:nowrap;" onclick="sendQuickAiPrompt('اعرض لي قائمة الملفات الموجودة في GitHub')">📁 ملفات المشروع</button>
    </div>
    <div style="display:flex; gap:6px;">
      <textarea id="aiUserPrompt" rows="2" placeholder="اكتب أمرك هنا..." style="margin:0; flex:1;"></textarea>
      <button type="button" class="submit-btn" style="width:auto; padding:0 16px; margin:0; background:#15803d;" onclick="runSmartAiAgent()">إرسال 🚀</button>
    </div>
  `;
  if (typeof openView === "function") openView("aiAgentModal");
}

function saveAiAgentSettings() {
  saveAiConfig({
    ghUser: document.getElementById("aiCfgGhUser").value.trim(),
    ghToken: document.getElementById("aiCfgGhToken").value.trim(),
    apiKey: document.getElementById("aiCfgApiKey").value.trim()
  });
  alert("✅ تم حفظ إعدادات الصلاحيات بنجاح!");
}
function appendAiBubble(sender, htmlText, isUser) {
  const box = document.getElementById("aiChatHistory");
  if (!box) return;
  const div = document.createElement("div");
  div.style.cssText = isUser
    ? "align-self:flex-start; background:#1e3a8a; color:#fff; padding:8px; border-radius:8px; max-width:88%; font-size:0.82rem;"
    : "align-self:stretch; background:#1e293b; color:#f8fafc; padding:8px; border-radius:8px; border-right:3px solid #38bdf8; font-size:0.82rem; white-space:pre-wrap;";
  div.innerHTML = `<strong>${sender}:</strong><br>${htmlText}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function sendQuickAiPrompt(txt) {
  const inp = document.getElementById("aiUserPrompt");
  if (inp) { inp.value = txt; runSmartAiAgent(); }
}

function captureBrowserSnapshot() {
  return {
    url: window.location.href,
    visibleText: document.body.innerText.slice(0, 1500),
    appState: typeof appState !== "undefined" ? {
      color: appState.color, pin: appState.pin, shiftTimes: appState.shiftTimes,
      schedule: appState.schedule, reports: (appState.reports || []).slice(0, 20),
      machineLogs: (appState.machineLogs || []).slice(0, 15)
    } : {}
  };
}

async function githubReadFile(cfg, filename) {
  const res = await fetch(`https://github.com{cfg.ghUser}/${AI_GITHUB_REPO}/contents/${filename}`, {
    headers: { Authorization: `token ${cfg.ghToken}` }
  });
  if (!res.ok) throw new Error(`تعذر قراءة ${filename}`);
  const data = await res.json();
  return { content: decodeURIComponent(escape(atob(data.content.replace(/\n/g, "")))), sha: data.sha };
}

async function githubWriteFile(cfg, filename, newContent, sha, msg) {
  const res = await fetch(`https://github.com{cfg.ghUser}/${AI_GITHUB_REPO}/contents/${filename}`, {
    method: "PUT",
    headers: { Authorization: `token ${cfg.ghToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg || `AI update ${filename}`, content: btoa(unescape(encodeURIComponent(newContent))), sha })
  });
  if (!res.ok) throw new Error(`فشل حفظ ${filename}`);
}

async function runSmartAiAgent() {
  const inp = document.getElementById("aiUserPrompt");
  const promptText = inp.value.trim();
  if (!promptText) return;
  inp.value = "";
  appendAiBubble("أنت", promptText, true);
  const bubble = appendAiBubble("المساعد الذكي", "⏳ جاري الفحص والتنفيذ...", false);
  const cfg = getAiConfig();

  if (!cfg.apiKey) {
    if (promptText.includes("ملفات") && cfg.ghUser && cfg.ghToken) {
      const r = await fetch(`https://github.com{cfg.ghUser}/${AI_GITHUB_REPO}/contents`, { headers: { Authorization: `token ${cfg.ghToken}` } });
      const list = await r.json();
      bubble.innerHTML = `<strong>المساعد الذكي:</strong><br>📁 الملفات:<br>• ${list.map(f => f.name).join("<br>• ")}`;
      return;
    }
    const reps = (typeof appState !== "undefined" && Array.isArray(appState.reports)) ? appState.reports : [];
    bubble.innerHTML = reps.length
      ? `<strong>المساعد الذكي:</strong><br>${reps.slice(0, 8).map((r, i) => `${i + 1}. <b>${r.machine}</b>: ${r.done} | ${r.dropped}`).join("\n")}`
      : `<strong>المساعد الذكي:</strong><br>⚠️ أدخل مفتاح Gemini API في <b>⚙️ إعدادات الربط</b> بالأعلى لتفعيل الكتابة والتعديل الكامل.`;
    return;
  }

  const sys = `أنت مساعد برمجي وإداري ترى المتصفح والبيانات: ${JSON.stringify(captureBrowserSnapshot())}.
لتعديل الإعدادات أرجع: <ACTION>{"type":"update_settings","color":"#15803d","pin":"1234","jsCode":"..."}</ACTION>
لتعديل ملف في GitHub أرجع: <ACTION>{"type":"write_github","file":"leader.js","code":"الكود الكامل","message":"تعديل"}</ACTION>`;

  try {
    const res = await fetch(`https://googleapis.com{cfg.apiKey}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: sys + "\n\nالطلب: " + promptText }] }] })
    });
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "لا يوجد رد.";
    const match = reply.match(/<ACTION>([\s\S]*?)<\/ACTION>/);
    bubble.innerHTML = `<strong>المساعد الذكي:</strong><br>${reply.replace(/<ACTION>[\s\S]*?<\/ACTION>/g, "").trim()}`;
    if (match) {
      const act = JSON.parse(match[1]);
      if (act.type === "update_settings") {
        if (act.color && typeof setThemeColor === "function") setThemeColor(act.color);
        if (act.pin && typeof appState !== "undefined") { appState.pin = act.pin; if (typeof saveToCloud === "function") await saveToCloud(); }
        if (act.jsCode) eval(act.jsCode);
        appendAiBubble("النظام", "✅ تم تطبيق التعديل وحفظه!", false);
      } else if (act.type === "write_github" && cfg.ghUser && cfg.ghToken) {
        const old = await githubReadFile(cfg, act.file);
        await githubWriteFile(cfg, act.file, act.code, old.sha, act.message);
        appendAiBubble("النظام", `🚀 تم تحديث ملف <b>${act.file}</b> في GitHub بنجاح!`, false);
      }
    }
  } catch (e) { bubble.innerHTML = `<strong>المساعد الذكي:</strong><br>❌ ${e.message}`; }
}

document.addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (btn && btn.innerText.includes("المحلل الذكي")) {
    e.preventDefault(); e.stopImmediatePropagation();
    openAiAnalystModal();
  }
}, true);
