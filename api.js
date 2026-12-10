// Shared helpers for index.html and admin.html.
const CFG = window.APP_CONFIG || {};
const $ = (sel) => document.querySelector(sel);

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function isConfigured() {
  return Boolean(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
}

async function rpc(fn, args = {}) {
  const res = await fetch(`${CFG.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    // Publishable keys (sb_publishable_...) go only in the apikey header.
    headers: { apikey: CFG.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || "Algo salió mal, intenta de nuevo");
  return data;
}

function showMsg(el, text, type = "error") {
  el.className = `msg ${type}`;
  el.textContent = text;
}

function clearMsg(el) {
  el.className = "msg";
  el.textContent = "";
}

async function withBusy(button, fn) {
  button.disabled = true;
  try { await fn(); } finally { button.disabled = false; }
}

const AVATARS = ["🎅", "🤶", "⛄", "🦌", "🎄", "🎁", "⭐", "🔔", "🍪", "🧦", "❄️", "🕵️",
  "🐻", "🐶", "🐱", "🦊", "🐧", "🦄", "🐸", "🐼", "😎", "🤓", "👑", "🥳"];

// Emoji when chosen, otherwise the first letter of the name.
function avatarHtml(person) {
  return person.avatar
    ? `<div class="avatar emoji">${esc(person.avatar)}</div>`
    : `<div class="avatar">${esc(person.name.charAt(0).toUpperCase())}</div>`;
}

// Fills `container` with emoji buttons that write the choice into `input`.
function setupAvatarPicker(container, input) {
  container.innerHTML = AVATARS.map((a) => `<button type="button" data-avatar="${a}">${a}</button>`).join("");
  const select = (value) => {
    input.value = value || "";
    container.querySelectorAll("button").forEach((b) => b.classList.toggle("selected", b.dataset.avatar === input.value));
  };
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-avatar]");
    if (btn) select(btn.dataset.avatar);
  });
  return select;
}

function renderPeople(participants, extra = () => "") {
  if (!participants.length) return `<p class="hint center">Todavía no hay nadie. ¡Sé el primero! 🎄</p>`;
  return participants.map((p) => `
    <div class="person">
      ${avatarHtml(p)}
      <div class="info">${esc(p.name)}</div>
      ${extra(p)}
    </div>`).join("");
}

// Decorations: string lights + falling snow.
(function decorate() {
  const lights = document.createElement("div");
  lights.className = "lights";
  lights.innerHTML = "<i></i>".repeat(Math.ceil(window.innerWidth / 44));
  const snow = document.createElement("div");
  snow.className = "snow";
  snow.innerHTML = Array.from({ length: 40 }, () => {
    const size = 8 + Math.random() * 14;
    return `<span style="left:${Math.random() * 100}%;font-size:${size}px;` +
      `animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s">❄</span>`;
  }).join("");
  document.body.prepend(snow, lights);
})();
