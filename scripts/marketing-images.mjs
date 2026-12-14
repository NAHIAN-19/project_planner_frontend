// Renders the home page's product pictures from SVG, in light and dark, with sharp.
// Run: node scripts/marketing-images.mjs   (needs the Geist font installed for crisp text)
// next/image then serves each picture as AVIF or WebP at the width each screen needs.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const OUT = new URL("../public/marketing/", import.meta.url);

const THEMES = {
  light: {
    bg: "#fbfbfb", side: "#f6f6f6", card: "#ffffff", border: "#e8e8e8", text: "#1c1c1c", muted: "#6b6b6b",
    soft: "#f1f1f1", ink: "#1f1f1f", inkText: "#fafafa",
    blue: "#2f6fc4", amber: "#a8701a", green: "#2f8a57", red: "#d4322c", violet: "#7a5bd1",
    glowA: "#c9dcff", glowB: "#e6d6ff", glowC: "#cdeee3",
  },
  dark: {
    bg: "#171717", side: "#1b1b1b", card: "#212121", border: "#2e2e2e", text: "#f2f2f2", muted: "#a1a1a1",
    soft: "#2a2a2a", ink: "#ececec", inkText: "#1c1c1c",
    blue: "#78a7ec", amber: "#e3b05a", green: "#62c08d", red: "#f0736b", violet: "#a993f0",
    glowA: "#22345a", glowB: "#33244f", glowC: "#173a33",
  },
};

// Lucide icon shapes (ISC licence) for the sidebar: dashboard, folder, check, inbox, support, settings.
const ICONS = [
  '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m9 12 2 2 4-4"/>',
  '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
  '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
];
const LOGO = (x, y, size, stroke) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></g>`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, { size = 14, weight = 400, fill, anchor = "start" } = {}) =>
  `<text x="${x}" y="${y}" font-family="Geist" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const rect = (x, y, w, h, r, fill, stroke) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>`;
const avatar = (cx, cy, r, initials, fill, t) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>` + text(cx, cy + r * 0.36, initials, { size: r * 0.85, weight: 600, fill: t.inkText === "#fafafa" ? "#ffffff" : "#111", anchor: "middle" });

function dashboard(t) {
  const W = 1600, H = 1000;
  const nav = ["Dashboard", "Projects", "Tasks", "Inbox", "Support", "Settings"];
  const tasks = [
    ["Review pricing page", "Urgent", t.red, "MK", t.violet, "Today", false],
    ["Pick final fonts", "Medium", t.blue, "JS", t.green, "Tomorrow", false],
    ["QA on small phones", "High", t.amber, "AR", t.blue, "Thu", false],
    ["Write launch copy", "High", t.amber, "AR", t.blue, "Done", true],
    ["Send beta invites", "Medium", t.blue, "MK", t.violet, "Mon", false],
  ];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  s += rect(0, 0, W, H, 0, t.bg);
  // sidebar
  s += rect(0, 0, 260, H, 0, t.side) + `<line x1="260" y1="0" x2="260" y2="${H}" stroke="${t.border}"/>`;
  s += rect(28, 30, 32, 32, 9, t.ink) + LOGO(35, 37, 18, t.inkText);
  s += text(72, 52, "Project Planner", { size: 16, weight: 600, fill: t.text });
  nav.forEach((n, i) => {
    const y = 104 + i * 42;
    if (i === 0) s += rect(16, y - 26, 228, 38, 10, t.soft);
    s += `<g transform="translate(31 ${y - 16}) scale(0.8)" fill="none" stroke="${i === 0 ? t.text : t.muted}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[i]}</g>`;
    s += text(62, y, n, { size: 15, weight: i === 0 ? 500 : 400, fill: i === 0 ? t.text : t.muted });
  });
  s += text(34, 420, "Projects", { size: 12, weight: 500, fill: t.muted });
  [["Website relaunch", t.blue], ["Mobile app", t.violet], ["Q1 hiring", t.green]].forEach(([n, c], i) => {
    s += `<circle cx="40" cy="${450 + i * 36}" r="5" fill="${c}"/>` + text(58, 455 + i * 36, n, { size: 14, fill: t.text });
  });
  s += avatar(46, 940, 16, "AR", t.blue, t) + text(72, 936, "Alex Rivera", { size: 14, weight: 500, fill: t.text }) + text(72, 954, "Owner", { size: 12, fill: t.muted });
  // header
  s += text(310, 82, "Good morning, Alex", { size: 30, weight: 600, fill: t.text });
  s += text(310, 112, "6 tasks are due this week. 2 need you today.", { size: 15, fill: t.muted });
  s += rect(1330, 52, 230, 40, 10, t.ink) + text(1445, 78, "New task", { size: 15, weight: 500, fill: t.inkText, anchor: "middle" });
  // stat cards
  const stats = [["Open tasks", "18", "+3 this week", t.blue], ["Due this week", "6", "2 today", t.amber], ["Done this month", "42", "Best month yet", t.green]];
  stats.forEach(([l, v, d, c], i) => {
    const x = 310 + i * 422;
    s += rect(x, 150, 398, 136, 18, t.card, t.border);
    s += text(x + 26, 190, l, { size: 14, weight: 500, fill: t.muted });
    s += text(x + 26, 248, v, { size: 44, weight: 600, fill: t.text });
    s += `<circle cx="${x + 26 + v.length * 27 + 16}" cy="236" r="4" fill="${c}"/>` + text(x + 26 + v.length * 27 + 28, 241, d, { size: 14, fill: t.muted });
  });
  // task list card
  s += rect(310, 314, 820, 640, 18, t.card, t.border);
  s += text(338, 356, "My tasks", { size: 18, weight: 600, fill: t.text });
  s += rect(1004, 334, 100, 32, 8, t.soft) + text(1054, 355, "This week", { size: 13, weight: 500, fill: t.muted, anchor: "middle" });
  tasks.forEach(([name, prio, pc, who, wc, due, done], i) => {
    const y = 404 + i * 104;
    if (i) s += `<line x1="338" y1="${y - 42}" x2="1102" y2="${y - 42}" stroke="${t.border}"/>`;
    s += done
      ? `<circle cx="352" cy="${y}" r="11" fill="${t.ink}"/><path d="M346 ${y}l4 4 8-8" fill="none" stroke="${t.inkText}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<circle cx="352" cy="${y}" r="10.5" fill="none" stroke="${t.muted}" stroke-width="1.5"/>`;
    s += text(378, y - 2, name, { size: 17, weight: 500, fill: done ? t.muted : t.text });
    if (done) s += `<line x1="378" y1="${y - 8}" x2="${378 + name.length * 7.9}" y2="${y - 8}" stroke="${t.muted}"/>`;
    s += `<circle cx="382" cy="${y + 21}" r="4" fill="${pc}"/>` + text(394, y + 26, `${prio} · Website relaunch`, { size: 13, fill: t.muted });
    s += rect(940, y - 16, 84, 30, 8, due === "Today" ? t.ink : t.soft) + text(982, y + 4, due, { size: 13, weight: 500, fill: due === "Today" ? t.inkText : t.muted, anchor: "middle" });
    s += avatar(1072, y, 15, who, wc, t);
  });
  // project progress card
  s += rect(1154, 314, 406, 300, 18, t.card, t.border);
  s += text(1182, 356, "Website relaunch", { size: 18, weight: 600, fill: t.text });
  s += text(1182, 382, "12 of 20 tasks done", { size: 14, fill: t.muted });
  s += rect(1182, 404, 350, 10, 5, t.soft) + rect(1182, 404, 210, 10, 5, t.ink);
  const bars = [["Design", 0.9, t.violet], ["Build", 0.62, t.blue], ["Launch", 0.25, t.amber]];
  bars.forEach(([l, p, c], i) => {
    const y = 456 + i * 48;
    s += text(1182, y + 5, l, { size: 14, fill: t.muted }) + rect(1262, y - 8, 270, 18, 6, t.soft) + rect(1262, y - 8, 270 * p, 18, 6, c);
  });
  // presence card
  s += rect(1154, 638, 406, 316, 18, t.card, t.border);
  s += text(1182, 680, "Around now", { size: 18, weight: 600, fill: t.text });
  const people = [["MK", "Maya Khan", "Editing Review pricing page", t.violet, true], ["JS", "Jun Sato", "Active now", t.green, true], ["DL", "Dana Lee", "Last seen 20 min ago", t.amber, false]];
  people.forEach(([i2, n, st, c, on], i) => {
    const y = 730 + i * 70;
    s += avatar(1200, y, 20, i2, c, t) + `<circle cx="1214" cy="${y + 14}" r="6" fill="${on ? t.green : t.muted}" stroke="${t.card}" stroke-width="3"/>`;
    s += text(1236, y - 3, n, { size: 15, weight: 500, fill: t.text }) + text(1236, y + 18, st, { size: 13, fill: t.muted });
  });
  return s + "</svg>";
}

function og(t) {
  const W = 1200, H = 630;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
  <radialGradient id="a" cx="15%" cy="10%" r="60%"><stop offset="0" stop-color="${t.glowA}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient>
  <radialGradient id="b" cx="90%" cy="0%" r="55%"><stop offset="0" stop-color="${t.glowB}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient>
  <radialGradient id="c" cx="75%" cy="100%" r="60%"><stop offset="0" stop-color="${t.glowC}"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient></defs>`;
  s += rect(0, 0, W, H, 0, t.bg) + `<rect width="${W}" height="${H}" fill="url(#a)"/><rect width="${W}" height="${H}" fill="url(#b)"/><rect width="${W}" height="${H}" fill="url(#c)"/>`;
  s += rect(80, 80, 44, 44, 12, t.ink) + LOGO(90, 90, 24, t.inkText) + text(140, 112, "Project Planner", { size: 26, weight: 600, fill: t.text });
  s += text(80, 300, "Plan the work.", { size: 76, weight: 600, fill: t.text });
  s += text(80, 390, "Keep everyone in step.", { size: 76, weight: 600, fill: t.text });
  const lanes = [[t.blue, 80, 360], [t.violet, 300, 300], [t.green, 520, 380], [t.amber, 760, 300]];
  lanes.forEach(([c, x, w], i) => (s += rect(x, 460 + i * 26, w, 16, 8, c)));
  s += text(80, 590, "Projects, tasks, roles and live presence. Free to start.", { size: 24, fill: t.muted });
  return s + "</svg>";
}

await mkdir(OUT, { recursive: true });
for (const [name, theme] of Object.entries(THEMES)) {
  // Rendered at twice the drawn size so text stays sharp on high-density screens.
  await sharp(Buffer.from(dashboard(theme)), { density: 144 }).png({ compressionLevel: 9, palette: false }).toFile(new URL(`dashboard-${name}.png`, OUT).pathname);
  // Phones get a tighter crop (the task list and who's around) so the text stays readable.
  await sharp(Buffer.from(dashboard(theme)), { density: 144 })
    .extract({ left: 590, top: 270, width: 1700, height: 1680 })
    .png({ compressionLevel: 9 })
    .toFile(new URL(`dashboard-${name}-phone.png`, OUT).pathname);
  if (name === "light") await sharp(Buffer.from(og(theme))).png({ compressionLevel: 9 }).toFile(new URL("og.png", OUT).pathname);
}
console.log("done");
