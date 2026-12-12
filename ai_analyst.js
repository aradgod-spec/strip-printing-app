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
  const apiUrl = "https://github.com" + cfg.ghUser + "/" + AI_GITHUB_REPO + "/contents/" + filename;
  const res = await fetch(apiUrl, { headers: { Authorization: "token " + cfg.ghToken } });
  if (!res.ok) throw new Error("تعذر قراءة " + filename);
  const data = await res.json();
  return { content: decodeURIComponent(escape(atob(data.content.replace(/\n/g, "")))), sha: data.sha };
}

async function githubWriteFile(cfg, filename, newContent, sha, msg) {
  const apiUrl = "https://github.com" + cfg.ghUser + "/" + AI_GITHUB_REPO + "/contents/" + filename;
  const res = await fetch(apiUrl, {
    method: "PUT",
    headers: { Authorization: "token " + cfg.ghToken, "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg || ("AI update " + filename), content: btoa(unescape(encodeURIComponent(newContent))), sha: sha })
  });
  if (!res.ok) throw new Error("فشل حفظ " + filename);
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
      const listUrl = "https://github.com" + cfg.ghUser + "/" + AI_GITHUB_REPO + "/contents";
      const r = await fetch(listUrl, { headers: { Authorization: "token " + cfg.ghToken } });
      const list = await r.json();
      bubble.innerHTML = "<strong>المساعد الذكي:</strong><br>📁 الملفات:<br>• " + list.map(f => f.name).join("<br>• ");
      return;
    }
    const reps = (typeof appState !== "undefined" && Array.isArray(appState.reports)) ? appState.reports : [];
    bubble.innerHTML = reps.length
      ? "<strong>المساعد الذكي:</strong><br>" + reps.slice(0, 8).map((r, i) => (i + 1) + ". <b>" + r.machine + "</b>: " + r.done + " | " + r.dropped).join("\n")
      : "<strong>المساعد الذكي:</strong><br>⚠️ أدخل مفتاح Gemini API في <b>⚙️ إعدادات الربط</b> بالأعلى لتفعيل الكتابة والتعديل الكامل.";
    return;
  }

  const sys = "أنت مساعد برمجي وإداري ترى المتصفح والبيانات: " + JSON.stringify(captureBrowserSnapshot()) +
    "\nلتعديل الإعدادات أرجع: <ACTION>{\"type\":\"update_settings\",\"color\":\"#15803d\",\"pin\":\"1234\",\"jsCode\":\"...\"}</ACTION>" +
    "\nلتعديل ملف في GitHub أرجع: <ACTION>{\"type\":\"write_github\",\"file\":\"leader.js\",\"code\":\"الكود الكامل\",\"message\":\"تعديل\"}</ACTION>";

  try {
    const gemUrl = "https://googleapis.com" + cfg.apiKey;
    const res = await fetch(gemUrl, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: sys + "\n\nالطلب: " + promptText }] }] })
    });
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "لا يوجد رد.";
    const match = reply.match(/<ACTION>([\s\S]*?)<\/ACTION>/);
    bubble.innerHTML = "<strong>المساعد الذكي:</strong><br>" + reply.replace(/<ACTION>[\s\S]*?<\/ACTION>/g, "").trim();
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
        appendAiBubble("النظام", "🚀 تم تحديث ملف <b>" + act.file + "</b> في GitHub بنجاح!", false);
      }
    }
  } catch (e) { bubble.innerHTML = "<strong>المساعد الذكي:</strong><br>❌ " + e.message; }
}

// ضمان بقاء زر المساعد الذكي ظاهراً في لوحة المسؤول باستمرار
setInterval(function () {
  const adminPanel = document.getElementById("adminPanelView");
  if (adminPanel && !document.getElementById("btnOpenSmartAiAgent")) {
    const btn = document.createElement("button");
    btn.id = "btnOpenSmartAiAgent";
    btn.type = "button";
    btn.className = "submit-btn";
    btn.style.cssText = "background:linear-gradient(135deg,#7c3aed,#1e3a8a); margin-top:8px; font-weight:bold;";
    btn.innerText = "🤖 المساعد البرمجي والإداري الذكي (شات + صيانة)";
    btn.onclick = openAiAnalystModal;
    const summaryBox = document.getElementById("adminSummaryBox");
    if (summaryBox && summaryBox.parentNode) {
      summaryBox.parentNode.insertBefore(btn, summaryBox.nextSibling);
    } else {
      adminPanel.appendChild(btn);
    }
  }
}, 500);
