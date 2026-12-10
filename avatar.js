// Illustrated Christmas avatars drawn as inline SVG.
// An avatar is stored as a short code: "a:" + 11 digits, one per trait.
// Trait order: skin, hairColor, hairStyle, hat, eyes, mouth, beard, scarf, sweater, background, gender.
// Gender digit: 0 man, 1 woman. Older 10-digit codes are drawn as men.

const AVATAR_PALETTE = {
  skin: ["#ffdbb4", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#5c3a21"],
  hair: ["#2b1b12", "#5a3825", "#a0662d", "#e6c068", "#b5523b", "#9e9e9e", "#f2f2f2"],
  scarf: ["#c8102e", "#1d6b45", "#e8b33a", "#2f6fb5", "#7b3fa0", "#f4f4f4"],
  sweater: ["#1d6b45", "#c8102e", "#2f6fb5", "#8a5a00", "#4a4a4a"],
  bg: ["#fde8eb", "#e4f3ea", "#fff1d6", "#e3eefc", "#f1e6fb"],
};
const INK = "#2b1d14";

const HAIR_BY_GENDER = { man: [0, 1, 1, 3], woman: [2, 2, 4, 3] }; // hairStyle values allowed

function isAvatarCode(value) {
  return typeof value === "string" && /^a:\d{10,11}$/.test(value);
}

function avatarGender(code) {
  return code.charAt(12) === "1" ? "woman" : "man";
}

function randomAvatarCode(gender = Math.random() < 0.5 ? "man" : "woman") {
  const rnd = (n) => Math.floor(Math.random() * n);
  const d = Array.from({ length: 10 }, () => rnd(10));
  d[2] = HAIR_BY_GENDER[gender][rnd(4)];
  if (gender === "woman") d[6] = rnd(6); // no beard
  return "a:" + d.join("") + (gender === "woman" ? "1" : "0");
}

function avatarSvg(code) {
  const d = code.slice(2).split("").map(Number);
  const pick = (list, i) => list[d[i] % list.length];
  const skin = pick(AVATAR_PALETTE.skin, 0);
  const hair = pick(AVATAR_PALETTE.hair, 1);
  const woman = d[10] === 1;
  const hairStyle = d[2] % 5;          // 0 bald, 1 short, 2 long, 3 curly, 4 bun
  const hat = d[3] % 5;                // 0 santa, 1 elf, 2 beanie, 3 antlers, 4 none
  const eyes = d[4] % 4;               // 0 dots, 1 happy, 2 wink, 3 glasses
  const mouth = d[5] % 3;              // 0 smile, 1 open, 2 big grin
  const beard = woman || d[6] < 6 ? 0 : d[6] < 8 ? 1 : 2; // mostly none, sometimes short or Santa
  const scarf = pick(AVATAR_PALETTE.scarf, 7);
  const sweater = pick(AVATAR_PALETTE.sweater, 8);
  const bg = pick(AVATAR_PALETTE.bg, 9);
  const stroke = `stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"`;
  const p = [];

  p.push(`<rect width="100" height="100" fill="${bg}"/>`);
  // Long hair falls behind the head.
  if (hairStyle === 2) p.push(`<path d="M24 46 C22 20 78 20 76 46 L79 80 C68 86 32 86 21 80 Z" fill="${hair}"/>`);
  if (hairStyle === 4 && hat >= 3) p.push(`<circle cx="50" cy="19" r="9" fill="${hair}"/>`);
  // Body, neck, ears, head.
  p.push(`<path d="M12 100 C12 78 30 69 50 69 C70 69 88 78 88 100 Z" fill="${sweater}"/>`);
  p.push(`<path d="M30 86 L34 92 L38 86 L42 92 L46 86 L50 92 L54 86 L58 92 L62 86 L66 92 L70 86" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`);
  p.push(`<rect x="44" y="60" width="12" height="12" fill="${skin}"/>`);
  p.push(`<circle cx="27" cy="50" r="5" fill="${skin}"/><circle cx="73" cy="50" r="5" fill="${skin}"/>`);
  p.push(`<ellipse cx="50" cy="48" rx="23" ry="25" fill="${skin}"/>`);
  // Hair on top of the head.
  if (hairStyle === 1 || hairStyle === 2 || hairStyle === 4) {
    p.push(`<path d="M27 42 C26 22 74 22 73 42 C66 33 58 31 50 34 C42 31 34 33 27 42 Z" fill="${hair}"/>`);
  }
  if (hairStyle === 3) {
    [[30, 36], [37, 29], [45, 26], [55, 26], [63, 29], [70, 36]].forEach(([x, y]) =>
      p.push(`<circle cx="${x}" cy="${y}" r="7" fill="${hair}"/>`));
  }
  // Eyes.
  if (eyes === 0) p.push(`<circle cx="41" cy="50" r="2.8" fill="${INK}"/><circle cx="59" cy="50" r="2.8" fill="${INK}"/>`);
  if (eyes === 1) p.push(`<path d="M37 51 Q41 46 45 51 M55 51 Q59 46 63 51" ${stroke}/>`);
  if (eyes === 2) p.push(`<circle cx="41" cy="50" r="2.8" fill="${INK}"/><path d="M55 50 Q59 47 63 50" ${stroke}/>`);
  if (eyes === 3) {
    p.push(`<circle cx="41" cy="50" r="2.4" fill="${INK}"/><circle cx="59" cy="50" r="2.4" fill="${INK}"/>`);
    p.push(`<circle cx="41" cy="50" r="6.5" ${stroke}/><circle cx="59" cy="50" r="6.5" ${stroke}/><path d="M47.5 50 L52.5 50" ${stroke}/>`);
  }
  if (woman && eyes !== 3) p.push(`<path d="M36 47 L34 45 M46 47 L48 45 M54 47 L52 45 M64 47 L66 45" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`);
  // Rosy cheeks.
  p.push(`<ellipse cx="35" cy="58" rx="4.5" ry="2.8" fill="#ff7a7a" opacity=".45"/><ellipse cx="65" cy="58" rx="4.5" ry="2.8" fill="#ff7a7a" opacity=".45"/>`);
  // Beard.
  if (beard === 1) p.push(`<path d="M30 54 C31 74 69 74 70 54 C64 64 58 66 50 66 C42 66 36 64 30 54 Z" fill="${hair}"/>`);
  if (beard === 2) {
    p.push(`<path d="M26 50 C24 86 76 86 74 50 C68 62 60 65 50 65 C40 65 32 62 26 50 Z" fill="#fff"/>`);
    p.push(`<path d="M38 60 C42 55 48 56 50 59 C52 56 58 55 62 60 C57 62 53 62 50 61 C47 62 43 62 38 60 Z" fill="#fff" stroke="#e6e6e6"/>`);
  }
  // Mouth.
  if (mouth === 0) p.push(`<path d="M44 61 Q50 66 56 61" ${stroke}/>`);
  if (mouth === 1) p.push(`<path d="M44 60 Q50 69 56 60 Z" fill="#7a2230"/>`);
  if (woman && mouth !== 1) p.push(`<path d="M45 61.5 Q50 64.5 55 61.5" stroke="#d94b6a" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>`);
  if (mouth === 2) p.push(`<path d="M41 59 Q50 68 59 59" ${stroke}/>`);
  // Scarf.
  p.push(`<rect x="30" y="66" width="40" height="9" rx="4.5" fill="${scarf}"/>`);
  p.push(`<rect x="40" y="66" width="4" height="9" fill="#fff" opacity=".55"/><rect x="52" y="66" width="4" height="9" fill="#fff" opacity=".55"/>`);
  p.push(`<rect x="57" y="71" width="9" height="17" rx="3" fill="${scarf}"/>`);
  // Hats.
  if (hat === 0) {
    p.push(`<path d="M25 34 C28 10 68 6 84 28 L74 34 Z" fill="#c8102e"/>`);
    p.push(`<rect x="22" y="29" width="56" height="10" rx="5" fill="#fff"/><circle cx="85" cy="29" r="5.5" fill="#fff"/>`);
  }
  if (hat === 1) {
    p.push(`<path d="M26 34 C32 8 62 0 88 8 C70 12 70 24 74 34 Z" fill="#1d6b45"/>`);
    p.push(`<rect x="23" y="29" width="54" height="9" rx="4.5" fill="#c8102e"/><circle cx="88" cy="9" r="4.5" fill="#e8b33a"/>`);
  }
  if (hat === 2) {
    p.push(`<path d="M25 37 C25 12 75 12 75 37 Z" fill="${scarf}"/>`);
    p.push(`<rect x="23" y="31" width="54" height="9" rx="4.5" fill="${scarf}"/><rect x="23" y="31" width="54" height="9" rx="4.5" fill="#000" opacity=".15"/>`);
    p.push(`<circle cx="50" cy="13" r="6.5" fill="#fff"/>`);
  }
  if (hat === 3) {
    const antler = `stroke="#8a5a2b" stroke-width="4" stroke-linecap="round" fill="none"`;
    p.push(`<path d="M37 28 L31 12 M32 16 L24 13 M34 21 L26 21" ${antler}/>`);
    p.push(`<path d="M63 28 L69 12 M68 16 L76 13 M66 21 L74 21" ${antler}/>`);
    p.push(`<circle cx="50" cy="56" r="4" fill="#e0242f"/><circle cx="48.6" cy="54.6" r="1.2" fill="#fff" opacity=".7"/>`);
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${p.join("")}</svg>`;
}
