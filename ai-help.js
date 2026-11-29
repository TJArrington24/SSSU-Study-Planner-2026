// AI Help tab: chat with a Gemini tutor through the "ai-help" Supabase edge function.
const HELP_FN = "ai-help";
const chat = [];                       // {role:"user"|"model", text}
const log = $("chat-log"), box = $("chat-in"), send = $("chat-send");

function addMsg(role, text) {
  const d = document.createElement("div");
  d.className = "msg " + role;
  d.textContent = text;                // textContent keeps it safe from HTML injection
  log.appendChild(d); log.scrollTop = log.scrollHeight;
}

async function ask(text) {
  if (!text.trim()) return;
  if (typeof sb === "undefined" || !sb || !user) return addMsg("model", "Log in first to use AI help.");
  addMsg("user", text); box.value = ""; send.disabled = true;
  const name = $("chat-course").value;
  const c = state.courses.find(x => x.name === name);
  const { data, error } = await sb.functions.invoke(HELP_FN, {
    body: { message: text, course: name, grade: c?.grade ?? null, history: chat.slice(-8) }
  });
  const reply = error ? "AI is busy right now. Please try again in a minute." : data.reply;
  chat.push({ role: "user", text }, { role: "model", text: reply });
  addMsg("model", reply); send.disabled = false;
}

send.onclick = () => ask(box.value);
box.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(box.value); } };
document.querySelectorAll("[data-ask]").forEach(b => b.onclick = () => {
  const name = $("chat-course").value || "my course";
  ask(b.dataset.ask.replace("{c}", name));
});

// keep the course dropdown in sync
const baseRender = render;
render = function () { baseRender(); const s = $("chat-course"), cur = s.value;
  s.innerHTML = '<option value="">General study help</option>' + state.courses.map(c => `<option>${esc(c.name)}</option>`).join("");
  s.value = cur; };
render();
