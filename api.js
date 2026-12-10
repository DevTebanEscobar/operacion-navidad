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

// Illustrated avatar (see avatar.js), emoji from older versions, or the name's first letter.
function avatarHtml(person, extraClass = "") {
  if (isAvatarCode(person.avatar)) return `<div class="avatar art ${extraClass}">${avatarSvg(person.avatar)}</div>`;
  if (person.avatar) return `<div class="avatar emoji ${extraClass}">${esc(person.avatar)}</div>`;
  return `<div class="avatar ${extraClass}">${esc(person.name.charAt(0).toUpperCase())}</div>`;
}

// Big preview + "another one" / "back" buttons; the chosen code goes into `input`.
function setupAvatarPicker(container, input) {
  container.innerHTML = `
    <div class="pick-gender">
      <button type="button" data-gender="woman">👩 Mujer</button>
      <button type="button" data-gender="man">👨 Hombre</button>
    </div>
    <div class="pick-row">
      <button type="button" class="pick-back" aria-label="Anterior">◀</button>
      <div class="pick-preview"></div>
      <button type="button" class="pick-next">🎲 Otro</button>
    </div>`;
  const history = [];
  const show = (code) => {
    input.value = code;
    container.querySelector(".pick-preview").innerHTML = avatarSvg(code);
    container.querySelector(".pick-back").disabled = history.length === 0;
    container.querySelectorAll("[data-gender]").forEach((b) =>
      b.classList.toggle("selected", b.dataset.gender === avatarGender(code)));
  };
  container.querySelector(".pick-next").addEventListener("click", () => {
    history.push(input.value);
    show(randomAvatarCode(avatarGender(input.value)));
  });
  container.querySelectorAll("[data-gender]").forEach((b) => b.addEventListener("click", () => {
    if (avatarGender(input.value) === b.dataset.gender) return;
    history.push(input.value);
    show(randomAvatarCode(b.dataset.gender));
  }));
  container.querySelector(".pick-back").addEventListener("click", () => {
    if (history.length) show(history.pop());
  });
  // Start from a given avatar, or a random one.
  return (value) => {
    history.length = 0;
    show(isAvatarCode(value) ? value : randomAvatarCode());
  };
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
