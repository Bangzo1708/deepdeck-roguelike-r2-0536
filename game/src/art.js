// Hand-drawn inline SVG art for DEEPDECK: card icons, node icons and creatures.
// Flat shapes + gradients only; no external assets, so the game plays fully offline.

const P = {
  gold:'#ffd166', teal:'#2ee6c8', pink:'#ff5d8f', violet:'#8b7bff',
  ink:'#0b2a44', brass:'#e0a458', brassD:'#9a6a2e', cream:'#fff3d6',
};

export function icon(name) {
  const paths = {
    harpoon:`<path d="M14 78 L64 18" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 8 L78 26 L58 28 Z" fill="${P.pink}"/><path d="M52 34 l14 2 -8 10 Z" fill="${P.pink}"/>
      <path d="M14 78 q-6 6 2 8" stroke="${P.brass}" stroke-width="5" fill="none"/>`,
    shield:`<path d="M46 8 L78 20 V48 C78 70 62 82 46 88 C30 82 14 70 14 48 V20 Z" fill="#3f8fd2" stroke="${P.cream}" stroke-width="4"/>
      <path d="M46 18 L68 26 V48 C68 64 57 73 46 78 C35 73 24 64 24 48 V26 Z" fill="#7cc4f5"/>
      <circle cx="46" cy="46" r="9" fill="${P.gold}"/>`,
    lantern:`<rect x="34" y="10" width="24" height="8" rx="3" fill="${P.brassD}"/>
      <path d="M30 22 h32 l5 46 h-42 Z" fill="rgba(255,209,102,.28)" stroke="${P.brass}" stroke-width="4"/>
      <ellipse cx="46" cy="46" rx="11" ry="16" fill="${P.gold}"/>
      <ellipse cx="46" cy="48" rx="5" ry="9" fill="#fff7dd"/>
      <rect x="28" y="70" width="36" height="8" rx="3" fill="${P.brassD}"/>`,
    hook:`<path d="M58 8 v34 a18 18 0 1 1 -18 -18" fill="none" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>
      <path d="M58 8 l-12 12 h24 Z" fill="${P.pink}"/><circle cx="58" cy="14" r="6" fill="${P.gold}"/>`,
    barnacle:`<g fill="#cbb7e8" stroke="#6d549e" stroke-width="3">
      <path d="M20 74 a16 16 0 0 1 32 0 Z"/><path d="M44 74 a14 14 0 0 1 28 0 Z"/><path d="M32 56 a12 12 0 0 1 24 0 Z"/></g>
      <g fill="#4a3570"><circle cx="36" cy="66" r="4"/><circle cx="58" cy="68" r="3.4"/><circle cx="44" cy="50" r="3"/></g>
      <path d="M14 78 h64" stroke="${P.teal}" stroke-width="5" stroke-linecap="round"/>`,
    door:`<rect x="22" y="10" width="48" height="72" rx="20" fill="#2c6ea8" stroke="${P.cream}" stroke-width="4"/>
      <circle cx="46" cy="46" r="15" fill="none" stroke="${P.gold}" stroke-width="6"/>
      <path d="M46 31 v30 M31 46 h30" stroke="${P.gold}" stroke-width="5"/>`,
    valve:`<circle cx="46" cy="46" r="24" fill="none" stroke="${P.pink}" stroke-width="8"/>
      <path d="M46 22 v48 M22 46 h48 M29 29 l34 34 M63 29 L29 63" stroke="${P.pink}" stroke-width="6"/>
      <circle cx="46" cy="46" r="8" fill="${P.gold}"/>`,
    twin:`<g stroke="${P.ink}" stroke-width="6" stroke-linecap="round">
      <path d="M18 80 L52 22"/><path d="M40 84 L74 26"/></g>
      <path d="M52 12 L66 28 L46 30 Z" fill="${P.pink}"/><path d="M74 16 L88 32 L68 34 Z" fill="${P.gold}"/>`,
    wave:`<path d="M6 58 q14 -26 30 -8 q14 16 28 0 q12 -14 22 -4" fill="none" stroke="#1593c9" stroke-width="9" stroke-linecap="round"/>
      <path d="M10 76 q14 -20 28 -6 q14 13 27 0 q11 -11 21 -3" fill="none" stroke="${P.teal}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="70" cy="22" r="9" fill="${P.gold}"/>`,
    bucket:`<path d="M22 30 h48 l-6 50 h-36 Z" fill="#8a5a33" stroke="${P.cream}" stroke-width="3"/>
      <ellipse cx="46" cy="30" rx="24" ry="8" fill="#c94f6d"/>
      <path d="M26 14 q20 -12 40 0" fill="none" stroke="${P.ink}" stroke-width="5"/>
      <circle cx="38" cy="52" r="5" fill="${P.cream}"/><circle cx="54" cy="62" r="4" fill="${P.cream}"/>`,
    rivet:`<rect x="12" y="36" width="44" height="20" rx="6" fill="${P.ink}"/>
      <path d="M56 40 h22 l6 6 -6 6 h-22 Z" fill="${P.brass}"/>
      <rect x="20" y="54" width="12" height="24" rx="4" fill="${P.brassD}"/>
      <g fill="${P.gold}"><circle cx="70" cy="22" r="4"/><circle cx="80" cy="32" r="3"/><circle cx="66" cy="70" r="3.4"/></g>`,
    bomb:`<circle cx="46" cy="54" r="28" fill="${P.ink}"/><rect x="38" y="16" width="16" height="14" rx="3" fill="${P.brass}"/>
      <path d="M46 16 q4 -10 14 -10" stroke="${P.gold}" stroke-width="4" fill="none"/>
      <path d="M62 2 l3 7 M70 8 l-7 2 M58 12 l6 -6" stroke="${P.gold}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="36" cy="44" r="7" fill="rgba(255,255,255,.35)"/>`,
    crush:`<path d="M46 6 v34" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>
      <path d="M24 34 L46 62 L68 34" fill="none" stroke="${P.pink}" stroke-width="10" stroke-linecap="round"/>
      <path d="M14 76 q16 -10 32 0 q16 10 32 0" fill="none" stroke="#1593c9" stroke-width="7" stroke-linecap="round"/>`,
    siphon:`<path d="M20 14 q40 6 34 34 q-5 24 16 28" fill="none" stroke="#c94f6d" stroke-width="11" stroke-linecap="round"/>
      <circle cx="20" cy="14" r="10" fill="${P.gold}"/><circle cx="72" cy="78" r="7" fill="${P.teal}"/>`,
    tank:`<rect x="32" y="18" width="28" height="60" rx="14" fill="#18b7d9" stroke="${P.cream}" stroke-width="4"/>
      <rect x="40" y="8" width="12" height="12" fill="${P.brass}"/>
      <path d="M38 44 q8 -8 16 0 M38 58 q8 -8 16 0" stroke="#dff7ff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    sonar:`<circle cx="30" cy="62" r="9" fill="${P.teal}"/>
      <path d="M44 48 a20 20 0 0 1 0 28 M58 36 a36 36 0 0 1 0 52 M72 24 a52 52 0 0 1 0 76"
        fill="none" stroke="#1593c9" stroke-width="7" stroke-linecap="round"/>`,
    anchor:`<circle cx="46" cy="14" r="8" fill="none" stroke="${P.ink}" stroke-width="6"/>
      <path d="M46 22 v52 M26 38 h40" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>
      <path d="M14 58 a34 34 0 0 0 64 0" fill="none" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>
      <path d="M14 58 l-4 -14 l16 6 Z M78 58 l4 -14 l-16 6 Z" fill="${P.pink}"/>`,
    pump:`<circle cx="46" cy="50" r="26" fill="#5d4a8a" stroke="${P.cream}" stroke-width="4"/>
      <path d="M46 50 L62 34" stroke="${P.gold}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="46" cy="50" r="6" fill="${P.gold}"/>
      <path d="M26 32 a26 26 0 0 1 14 -10" stroke="${P.pink}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    whirl:`<path d="M46 12 a34 34 0 1 1 -34 34 a26 26 0 1 0 26 -26 a17 17 0 1 1 -17 17 a9 9 0 1 0 9 -9"
      fill="none" stroke="#1593c9" stroke-width="8" stroke-linecap="round"/>`,
    patch:`<rect x="16" y="30" width="60" height="32" rx="16" fill="#f2b8c6" stroke="${P.cream}" stroke-width="3" transform="rotate(-18 46 46)"/>
      <rect x="34" y="36" width="24" height="20" rx="5" fill="#fff0f4" transform="rotate(-18 46 46)"/>
      <g fill="#c94f6d"><circle cx="26" cy="52" r="3"/><circle cx="66" cy="40" r="3"/></g>`,
    tooth:`<path d="M26 10 q34 4 40 30 q-16 4 -22 22 q-4 14 -10 20 q-4 -16 -12 -28 q-10 -16 -14 -30 q8 -12 18 -14 Z"
      fill="${P.cream}" stroke="#c9b48a" stroke-width="3"/>`,
    choir:`<g fill="${P.violet}"><ellipse cx="30" cy="66" rx="11" ry="8" transform="rotate(-18 30 66)"/>
      <ellipse cx="62" cy="58" rx="11" ry="8" transform="rotate(-18 62 58)"/></g>
      <path d="M40 62 V20 l32 -8 v42" fill="none" stroke="${P.violet}" stroke-width="7"/>
      <circle cx="46" cy="30" r="5" fill="${P.teal}"/>`,
    bell:`<path d="M46 10 a6 6 0 0 1 6 6 c14 4 20 14 20 30 l4 16 H16 l4 -16 c0 -16 6 -26 20 -30 a6 6 0 0 1 6 -6 Z"
      fill="${P.brass}" stroke="${P.brassD}" stroke-width="3"/>
      <circle cx="46" cy="72" r="8" fill="${P.brassD}"/>
      <path d="M30 34 q-4 12 -2 22" stroke="#ffe9b0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    mael:`<path d="M10 24 q36 -16 72 0 q-30 14 -56 6 q30 12 52 2 q-24 16 -50 10"
      fill="none" stroke="${P.violet}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="46" cy="70" r="9" fill="${P.teal}"/>`,
    kraken:`<g fill="none" stroke="#7a4fa3" stroke-width="10" stroke-linecap="round">
      <path d="M24 84 q-8 -34 10 -48"/><path d="M46 86 q0 -40 4 -56"/><path d="M68 84 q8 -34 -8 -48"/></g>
      <g fill="#e5d4ff"><circle cx="30" cy="58" r="4"/><circle cx="48" cy="52" r="4"/><circle cx="62" cy="58" r="4"/></g>`,
    wind:`<path d="M8 34 h44 a12 12 0 1 0 -12 -12 M4 54 h56 a12 12 0 1 1 -12 12 M14 74 h30"
      fill="none" stroke="#1593c9" stroke-width="8" stroke-linecap="round"/>`,
    compass:`<circle cx="46" cy="48" r="34" fill="${P.cream}" stroke="${P.brass}" stroke-width="6"/>
      <path d="M46 24 L56 48 L46 72 L36 48 Z" fill="${P.pink}"/>
      <path d="M22 48 L46 38 L70 48 L46 58 Z" fill="#3f8fd2"/><circle cx="46" cy="48" r="6" fill="${P.ink}"/>`,
    heart:`<path d="M46 80 C14 56 12 34 26 22 C38 12 46 22 46 30 C46 22 54 12 66 22 C80 34 78 56 46 80 Z"
      fill="${P.pink}"/><path d="M28 34 q6 -8 14 -6" stroke="#ffd9e5" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    pearl:`<circle cx="46" cy="48" r="26" fill="#fdf6ff"/><circle cx="36" cy="38" r="9" fill="#fff"/>
      <path d="M14 78 q32 14 64 0 l-8 10 h-48 Z" fill="#c9a8e8"/>`,
    swords:`<g stroke="${P.cream}" stroke-width="6" stroke-linecap="round">
      <path d="M18 14 L66 62"/><path d="M74 14 L26 62"/></g>
      <path d="M60 68 l14 14 M32 68 L18 82" stroke="${P.gold}" stroke-width="8" stroke-linecap="round"/>`,
    skull:`<path d="M46 8 a30 28 0 0 1 30 28 c0 14 -8 20 -14 24 v12 H30 V60 C24 56 16 50 16 36 A30 28 0 0 1 46 8 Z"
      fill="${P.cream}"/><circle cx="33" cy="40" r="8" fill="${P.ink}"/><circle cx="59" cy="40" r="8" fill="${P.ink}"/>
      <path d="M46 50 l-5 10 h10 Z" fill="${P.ink}"/><path d="M36 72 v8 M46 72 v8 M56 72 v8" stroke="${P.ink}" stroke-width="4"/>`,
    shrine:`<path d="M14 84 h64 M20 84 V44 M72 84 V44 M10 44 L46 16 L82 44 Z" fill="none" stroke="${P.teal}" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="46" cy="60" r="11" fill="${P.gold}"/>`,
    scale:`<path d="M46 12 v56 M20 22 h52" stroke="${P.gold}" stroke-width="6" stroke-linecap="round"/>
      <path d="M20 22 L8 46 h24 Z M72 22 L60 46 h24 Z" fill="${P.brass}"/>
      <path d="M30 84 h32" stroke="${P.gold}" stroke-width="7" stroke-linecap="round"/>`,
    question:`<text x="46" y="72" font-size="66" font-weight="900" text-anchor="middle" fill="${P.gold}"
      font-family="Trebuchet MS,sans-serif">?</text>`,
    chest:`<rect x="12" y="38" width="68" height="42" rx="7" fill="#8a5a33" stroke="${P.cream}" stroke-width="3"/>
      <path d="M12 42 a34 24 0 0 1 68 0 Z" fill="#a9743f" stroke="${P.cream}" stroke-width="3"/>
      <rect x="40" y="46" width="12" height="18" rx="3" fill="${P.gold}"/>`,
    glowworm:`<path d="M28 18 h36 l4 56 a8 8 0 0 1 -8 8 h-28 a8 8 0 0 1 -8 -8 Z"
      fill="rgba(190,240,255,.35)" stroke="${P.cream}" stroke-width="4"/>
      <rect x="26" y="8" width="40" height="10" rx="4" fill="${P.brassD}"/>
      <g fill="${P.teal}"><circle cx="38" cy="44" r="6"/><circle cx="56" cy="56" r="5"/>
      <circle cx="44" cy="68" r="4.4"/><circle cx="58" cy="34" r="3.6"/></g>
      <g fill="#eafffa"><circle cx="38" cy="44" r="2.4"/><circle cx="56" cy="56" r="2"/></g>`,
    squid:`<path d="M46 8 c18 0 26 16 26 32 l-8 10 h-36 l-8 -10 c0 -16 8 -32 26 -32 Z" fill="#b388e8"/>
      <g stroke="#8b5fc0" stroke-width="8" fill="none" stroke-linecap="round">
      <path d="M28 52 q-6 18 2 30"/><path d="M46 54 q0 20 -4 30"/><path d="M64 52 q6 18 -2 30"/></g>
      <circle cx="36" cy="36" r="5" fill="${P.ink}"/><circle cx="56" cy="36" r="5" fill="${P.ink}"/>`,
  };
  return `<svg viewBox="0 0 92 92" aria-hidden="true">${paths[name] || paths.question}</svg>`;
}

// The lantern-keeper hero: brass diving suit, glowing lantern, harpoon.
export function heroArt() {
  return `<svg viewBox="0 0 260 300" aria-hidden="true">
    <ellipse cx="128" cy="286" rx="86" ry="13" fill="rgba(0,0,0,.45)"/>
    <path d="M96 196 l-14 74 h34 l10 -58 Z" fill="#7a4a24"/>
    <path d="M150 196 l18 74 h-36 l-8 -58 Z" fill="#8a5a2e"/>
    <path d="M76 270 h44 v14 H70 Z M128 270 h48 l6 14 h-54 Z" fill="#4c2f16"/>
    <path d="M82 118 q46 -26 92 0 l10 84 q-56 20 -112 0 Z" fill="#b5762f"/>
    <path d="M82 118 q46 -26 92 0 l4 34 q-50 16 -100 0 Z" fill="#d99a4a"/>
    <rect x="96" y="168" width="64" height="16" rx="7" fill="#6e441e"/>
    <circle cx="128" cy="176" r="10" fill="${P.gold}"/>
    <path d="M86 128 q-40 22 -38 66 l26 6 q4 -34 26 -52 Z" fill="#a5692c"/>
    <path d="M170 128 q44 14 52 52 l-24 10 q-10 -30 -36 -44 Z" fill="#a5692c"/>
    <circle cx="128" cy="76" r="52" fill="#c98a3d"/>
    <circle cx="128" cy="76" r="52" fill="none" stroke="#8a5a24" stroke-width="5"/>
    <circle cx="128" cy="78" r="36" fill="#0e3a56"/>
    <circle cx="128" cy="78" r="36" fill="none" stroke="${P.gold}" stroke-width="6"/>
    <ellipse cx="128" cy="84" rx="21" ry="24" fill="#f2c49b"/>
    <path d="M108 66 q20 -14 40 0 l-2 -12 q-18 -9 -36 0 Z" fill="#3a2a1c"/>
    <circle cx="119" cy="82" r="3.4" fill="#1c1c22"/><circle cx="137" cy="82" r="3.4" fill="#1c1c22"/>
    <path d="M120 98 q8 6 16 0" stroke="#8a5a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M104 56 a36 36 0 0 1 30 -14" stroke="rgba(190,240,255,.85)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g fill="${P.gold}"><circle cx="82" cy="52" r="5"/><circle cx="174" cy="52" r="5"/>
      <circle cx="82" cy="104" r="5"/><circle cx="174" cy="104" r="5"/></g>
    <rect x="112" y="16" width="32" height="14" rx="6" fill="#8a5a24"/>
    <path d="M56 196 q-6 30 14 40" stroke="#5d3c1a" stroke-width="7" fill="none"/>
    <g><rect x="52" y="228" width="38" height="10" rx="4" fill="${P.brassD}"/>
      <path d="M54 238 h34 l5 40 h-44 Z" fill="rgba(255,209,102,.35)" stroke="${P.brass}" stroke-width="4"/>
      <ellipse cx="71" cy="258" rx="12" ry="17" fill="${P.gold}"/>
      <ellipse cx="71" cy="260" rx="5.5" ry="10" fill="#fff7dd"/>
      <circle cx="71" cy="258" r="34" fill="rgba(255,205,90,.20)"/></g>
    <path d="M206 178 L246 96" stroke="#5d3c1a" stroke-width="7" stroke-linecap="round"/>
    <path d="M246 82 L258 104 L238 106 Z" fill="#dfe9f2"/>
    <path d="M96 118 q-14 -34 6 -58 M160 118 q16 -32 2 -56" stroke="#3f6e5a" stroke-width="9" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function creatureArt(kind) {
  const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#fff"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#14141c"/><circle cx="${x + 2}" cy="${y - 2}" r="2.2" fill="#fff"/>`;
  const teeth = (x, y, n, w = 13, h = 20, flip = 1) => Array.from({ length: n }, (_, i) =>
    `<path d="M${x + i * w} ${y} l${w / 2} ${h * flip} l${w / 2} ${-h * flip} Z" fill="#fff6e0"/>`).join('');
  const art = {
    angler: `<ellipse cx="150" cy="272" rx="96" ry="13" fill="rgba(0,0,0,.45)"/>
      <path d="M40 168 q10 -84 104 -88 q92 -4 108 62 q10 44 -26 76 q-70 52 -140 22 q-52 -22 -46 -72 Z" fill="#31567e"/>
      <path d="M40 168 q10 -84 104 -88 q40 -2 68 18 q-66 8 -104 44 q-40 38 -52 92 q-20 -26 -16 -66 Z" fill="#48749e"/>
      <path d="M84 196 q66 40 138 6 q-12 34 -56 44 q-56 10 -82 -50 Z" fill="#7d1f3d"/>
      ${teeth(96, 200, 8, 15, 24)}${teeth(104, 238, 7, 15, -20)}
      ${eye(108, 138, 8)}
      <path d="M120 84 q6 -44 52 -52" stroke="#7cc4f5" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="180" cy="30" r="17" fill="${P.gold}"/><circle cx="180" cy="30" r="30" fill="rgba(255,209,102,.22)"/>
      <path d="M238 150 q44 -16 40 26 q-4 36 -44 30 Z" fill="#26476b"/>
      <path d="M96 246 q-24 30 -52 26 q16 -30 40 -38 Z" fill="#26476b"/>`,
    jelly: `<ellipse cx="150" cy="276" rx="72" ry="11" fill="rgba(0,0,0,.4)"/>
      <path d="M62 148 a88 84 0 0 1 176 0 q-22 16 -44 0 q-22 16 -44 0 q-22 16 -44 0 q-22 16 -44 0 Z"
        fill="rgba(196,168,255,.78)"/>
      <path d="M84 130 a66 60 0 0 1 60 -52" stroke="rgba(255,255,255,.75)" stroke-width="9" fill="none" stroke-linecap="round"/>
      <ellipse cx="150" cy="104" rx="34" ry="26" fill="rgba(255,93,143,.55)"/>
      ${eye(122, 126, 7)}${eye(178, 126, 7)}
      <path d="M138 146 q12 8 24 0" stroke="#4a3570" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g stroke="rgba(216,190,255,.9)" stroke-width="9" fill="none" stroke-linecap="round">
        <path d="M84 156 q-14 54 4 104"/><path d="M118 162 q-8 58 6 108"/>
        <path d="M152 164 q2 58 -6 104"/><path d="M186 162 q10 56 -2 106"/><path d="M216 156 q16 52 0 100"/></g>
      <g fill="${P.teal}"><circle cx="88" cy="222" r="5"/><circle cx="146" cy="238" r="5"/><circle cx="196" cy="224" r="5"/></g>`,
    crab: `<ellipse cx="150" cy="276" rx="104" ry="13" fill="rgba(0,0,0,.45)"/>
      <g stroke="#a83a32" stroke-width="13" fill="none" stroke-linecap="round">
        <path d="M78 226 l-44 40"/><path d="M96 240 l-30 38"/><path d="M222 226 l44 40"/><path d="M204 240 l30 38"/></g>
      <path d="M52 190 q0 -78 98 -78 q98 0 98 78 q0 52 -98 52 q-98 0 -98 -52 Z" fill="#c94f42"/>
      <path d="M72 168 q10 -44 78 -46 q-44 14 -62 52 q-12 24 -8 54 q-14 -26 -8 -60 Z" fill="#e07a63"/>
      <path d="M96 132 q54 -18 108 0" stroke="#8f2f28" stroke-width="7" fill="none"/>
      <path d="M52 176 q-52 -8 -58 -54 q36 -8 52 22 q-26 -2 -34 -20 q30 2 44 30 Z" fill="#d95f4e"/>
      <path d="M248 176 q52 -8 58 -54 q-36 -8 -52 22 q26 -2 34 -20 q-30 2 -44 30 Z" fill="#d95f4e"/>
      <path d="M122 116 v-30 M178 116 v-30" stroke="#8f2f28" stroke-width="8" stroke-linecap="round"/>
      ${eye(122, 78, 8)}${eye(178, 78, 8)}
      <path d="M124 196 q26 14 52 0" stroke="#6e211c" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M150 128 l10 22 h-20 Z" fill="${P.gold}"/>`,
    eel: `<ellipse cx="150" cy="276" rx="90" ry="12" fill="rgba(0,0,0,.4)"/>
      <path d="M66 268 q-30 -70 22 -104 q44 -30 34 -78 q-6 -34 34 -44" fill="none" stroke="#1f8a70" stroke-width="42" stroke-linecap="round"/>
      <path d="M66 268 q-30 -70 22 -104 q44 -30 34 -78" fill="none" stroke="#2ee6c8" stroke-width="12" stroke-linecap="round" opacity=".55"/>
      <ellipse cx="172" cy="52" rx="42" ry="34" fill="#27a887"/>
      <path d="M196 66 q34 8 30 26 q-22 12 -44 -2 Z" fill="#7d1f3d"/>${teeth(196, 70, 4, 11, 15)}
      ${eye(160, 44, 7)}
      <g stroke="${P.gold}" stroke-width="6" fill="none" stroke-linecap="round">
        <path d="M96 120 l-20 22 l16 2 l-14 20"/><path d="M150 196 l-20 22 l16 2 l-14 20"/></g>`,
    diver: `<ellipse cx="150" cy="282" rx="76" ry="12" fill="rgba(0,0,0,.45)"/>
      <path d="M118 200 l-16 70 h32 l10 -54 Z M164 200 l20 70 h-34 l-8 -54 Z" fill="#3d4a3a"/>
      <path d="M100 122 q50 -24 100 0 l8 82 q-58 18 -116 0 Z" fill="#55634e"/>
      <path d="M104 130 q-44 20 -46 62 l26 6 q6 -32 30 -50 Z M196 130 q42 16 48 54 l-26 8 q-8 -28 -32 -44 Z" fill="#46543f"/>
      <circle cx="150" cy="78" r="50" fill="#6e7a63"/><circle cx="150" cy="78" r="50" fill="none" stroke="#39422f" stroke-width="5"/>
      <circle cx="150" cy="80" r="34" fill="#0a2436"/><circle cx="150" cy="80" r="34" fill="none" stroke="#8a927e" stroke-width="6"/>
      <path d="M128 62 l30 34 M158 60 l-26 36" stroke="rgba(190,240,255,.8)" stroke-width="4"/>
      <circle cx="138" cy="82" r="5" fill="${P.teal}"/><circle cx="162" cy="82" r="5" fill="${P.teal}"/>
      <g fill="#7ee787" opacity=".8"><circle cx="112" cy="150" r="7"/><circle cx="188" cy="168" r="6"/><circle cx="150" cy="196" r="5"/></g>
      <path d="M232 182 L262 104" stroke="#39422f" stroke-width="7" stroke-linecap="round"/>
      <path d="M262 92 L272 112 L254 114 Z" fill="#9fb3a4"/>`,
    squid: `<ellipse cx="150" cy="278" rx="80" ry="12" fill="rgba(0,0,0,.4)"/>
      <path d="M150 14 q62 26 58 104 l-14 44 H106 l-14 -44 q-4 -78 58 -104 Z" fill="#8b5fc0"/>
      <path d="M118 44 q-20 40 -12 92" stroke="#c4a8ff" stroke-width="12" fill="none" stroke-linecap="round"/>
      ${eye(122, 128, 9)}${eye(178, 128, 9)}
      <path d="M136 152 q14 10 28 0" stroke="#3d2560" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g stroke="#7448ad" stroke-width="15" fill="none" stroke-linecap="round">
        <path d="M104 168 q-26 52 -6 96"/><path d="M132 174 q-10 56 4 98"/>
        <path d="M168 174 q10 56 -4 98"/><path d="M196 168 q26 52 6 96"/></g>
      <g fill="#e5d4ff"><circle cx="104" cy="216" r="5"/><circle cx="140" cy="232" r="5"/>
        <circle cx="164" cy="232" r="5"/><circle cx="196" cy="216" r="5"/></g>`,
    priest: `<ellipse cx="150" cy="282" rx="84" ry="12" fill="rgba(0,0,0,.45)"/>
      <path d="M96 282 q6 -120 54 -150 q48 30 54 150 Z" fill="#2c2150"/>
      <path d="M118 282 q4 -96 32 -124 q28 28 32 124 Z" fill="#453372"/>
      <path d="M104 190 q-40 26 -34 70 l26 4 q2 -36 24 -56 Z M196 190 q40 26 34 70 l-26 4 q-2 -36 -24 -56 Z" fill="#352863"/>
      <circle cx="150" cy="96" r="44" fill="#e8e2d2"/>
      <path d="M112 78 a44 44 0 0 1 76 0 l-8 -34 h-60 Z" fill="${P.brass}"/>
      <circle cx="150" cy="30" r="10" fill="${P.gold}"/>
      <circle cx="134" cy="98" r="6" fill="#14141c"/><circle cx="166" cy="98" r="6" fill="#14141c"/>
      <path d="M136 124 q14 8 28 0" stroke="#6e5a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g transform="translate(196,196) scale(1.15)">${icon('bell').replace(/<\/?svg[^>]*>/g, '')}</g>
      <circle cx="150" cy="176" r="13" fill="${P.gold}"/>`,
    warden: `<ellipse cx="150" cy="282" rx="96" ry="13" fill="rgba(0,0,0,.45)"/>
      <path d="M104 206 l-14 68 h36 l10 -52 Z M182 206 l16 68 h-38 l-8 -52 Z" fill="#333d47"/>
      <path d="M84 116 q66 -30 132 0 l12 96 q-78 24 -156 0 Z" fill="#4a5a68"/>
      <path d="M84 116 q66 -30 132 0 l4 40 q-70 20 -140 0 Z" fill="#63798a"/>
      <path d="M88 128 q-48 24 -46 72 l30 6 q4 -38 30 -58 Z M212 128 q48 24 46 72 l-30 6 q-4 -38 -30 -58 Z" fill="#3d4c5a"/>
      <circle cx="150" cy="72" r="50" fill="#5a6e7e"/>
      <path d="M104 66 h92 l-8 34 h-76 Z" fill="#222e38"/>
      <circle cx="130" cy="82" r="6" fill="${P.pink}"/><circle cx="170" cy="82" r="6" fill="${P.pink}"/>
      <path d="M112 34 q38 -22 76 0 l-6 -20 h-64 Z" fill="${P.brass}"/>
      <rect x="128" y="152" width="44" height="34" rx="8" fill="#222e38"/>
      <circle cx="150" cy="169" r="11" fill="${P.pink}"/>`,
    leviathan: `<ellipse cx="150" cy="280" rx="118" ry="14" fill="rgba(0,0,0,.5)"/>
      <path d="M18 176 q-6 -104 118 -118 q116 -12 142 66 q18 56 -30 96 q-86 62 -168 24 q-62 -28 -62 -68 Z" fill="#274b73"/>
      <path d="M18 176 q-6 -104 118 -118 q52 -6 92 18 q-84 2 -136 48 q-52 46 -62 112 q-14 -28 -12 -60 Z" fill="#3a6a9c"/>
      <path d="M70 200 q82 52 176 8 q-14 44 -70 58 q-70 16 -106 -66 Z" fill="#7d1f3d"/>
      ${teeth(84, 204, 10, 17, 30)}${teeth(96, 252, 8, 17, -24)}
      ${eye(104, 132, 10)}
      <path d="M120 66 q40 -40 92 -30" stroke="${P.brass}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <g transform="translate(196,-6) scale(1.5)">${icon('bell').replace(/<\/?svg[^>]*>/g, '')}</g>
      <circle cx="150" cy="86" r="26" fill="rgba(255,209,102,.28)"/>
      <path d="M262 150 q52 -14 44 34 q-8 42 -52 32 Z" fill="#1d3a5c"/>
      <path d="M84 252 q-30 34 -64 28 q20 -34 50 -42 Z" fill="#1d3a5c"/>
      <g fill="${P.teal}"><circle cx="66" cy="120" r="6"/><circle cx="92" cy="96" r="5"/><circle cx="238" cy="110" r="6"/></g>`,
  };
  return `<svg viewBox="0 0 300 300" aria-hidden="true">${art[kind] || art.angler}</svg>`;
}
