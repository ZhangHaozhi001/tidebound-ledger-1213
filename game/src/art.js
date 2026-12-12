// All art is drawn here as inline SVG: foe silhouettes, card motifs,
// icons and the lighthouse backdrop. No image files, no network, and
// every shape is original to this game.

const ICON_PATHS = {
  sword: 'M4 20 L16 8 M14 4 l6 6 -3 1 -4 -4 z M6 14 l4 4',
  shield: 'M12 3 l7 3 v6 c0 4 -3 7 -7 9 c-4 -2 -7 -5 -7 -9 V6 z',
  swell: 'M12 20 V8 M6 13 l6 -6 6 6 M5 21 h14',
  moon: 'M20 14 A8 8 0 1 1 10 4 a6.5 6.5 0 0 0 10 10 z',
  wave: 'M2 10 q5 -6 10 0 t10 0 M2 16 q5 -6 10 0 t10 0',
  cross: 'M12 4 v16 M5 11 h14',
  bell: 'M12 3 a6 6 0 0 1 6 6 c0 5 2 6 2 6 H4 s2 -1 2 -6 a6 6 0 0 1 6 -6 M10 19 a2 2 0 0 0 4 0',
  skull: 'M12 3 a8 8 0 0 1 8 8 c0 3 -2 4 -3 5 v3 h-10 v-3 c-1 -1 -3 -2 -3 -5 a8 8 0 0 1 8 -8 M9 12 h.1 M15 12 h.1',
  question: 'M9 9 a3 3 0 1 1 4.6 2.3 c-1 .5 -1.6 1.2 -1.6 2.7 M12 18 h.1',
  coin: 'M12 3 a9 9 0 1 0 0 18 a9 9 0 0 0 0 -18 M12 7 v10 M15 9.5 c-.6 -1 -4.4 -1 -4.4 1 c0 2.6 5 1.4 5 4 c0 2 -3.8 2 -4.6 1',
  anchor: 'M12 4 v13 M6 10 H4 a8 8 0 0 0 16 0 h-2 M8 7 h8 M12 4 a2 2 0 1 0 0 -.1',
  key: 'M14 10 a5 5 0 1 0 -4.6 6.2 L4 21 v-4 h4 v-4 h3.4 A5 5 0 0 0 14 10',
  lens: 'M11 5 a6 6 0 1 0 0 12 a6 6 0 0 0 0 -12 M15.5 15.5 L21 21',
  flame: 'M12 3 c2 4 6 6 6 11 a6 6 0 0 1 -12 0 c0 -3 2 -5 3 -7 c.5 2 1.5 3 3 3 c-.8 -2.4 -.5 -5 0 -7 z',
  feather: 'M20 4 c-7 0 -14 6 -15 14 l-1 3 3 -1 C15 19 20 12 20 4 M5 19 C9 13 13 9 18 6',
  chart: 'M4 5 l5 -2 6 2 5 -2 v14 l-5 2 -6 -2 -5 2 z M9 3 v14 M15 5 v14',
  glass: 'M7 3 h10 l-2 7 a3 3 0 0 1 -6 0 z M12 13 v6 M8 21 h8',
  heart: 'M12 20 C6 16 3 12.5 3 9 a5 5 0 0 1 9 -3 a5 5 0 0 1 9 3 c0 3.5 -3 7 -9 11 z',
  coat: 'M9 3 L4 7 l3 3 v11 h10 V10 l3 -3 -5 -4 a3 3 0 0 1 -6 0 z',
  lamp: 'M10 3 h4 M9 7 h6 l1 10 H8 z M12 10 a2.5 2.5 0 1 0 0 5 a2.5 2.5 0 0 0 0 -5 M7 21 h10',
  pouch: 'M9 4 h6 l1 4 a7 7 0 1 1 -8 0 z M9 8 h6',
  burst: 'M12 2 v5 M12 17 v5 M2 12 h5 M17 12 h5 M5 5 l3.5 3.5 M15.5 15.5 L19 19 M19 5 l-3.5 3.5 M8.5 15.5 L5 19',
  drop: 'M12 3 c3 5 6 8.5 6 12 a6 6 0 0 1 -12 0 c0 -3.5 3 -7 6 -12 z',
  eye: 'M2 12 s3.5 -6 10 -6 10 6 10 6 -3.5 6 -10 6 -10 -6 -10 -6 M12 9 a3 3 0 1 0 0 6 a3 3 0 0 0 0 -6',
};

export function icon(name, size = 16) {
  const path = ICON_PATHS[name] || ICON_PATHS.question;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

// Foe portraits: layered silhouettes with a lit rim, one per shape.
const FOE_ART = {
  gull: (h) => `
    <path d="M30 78 Q60 40 105 52 Q150 40 178 76 Q140 66 112 84 Q104 96 96 84 Q66 66 30 78Z" fill="hsl(${h} 45% 78%)"/>
    <ellipse cx="104" cy="86" rx="30" ry="20" fill="hsl(${h} 35% 92%)"/>
    <circle cx="126" cy="72" r="13" fill="hsl(${h} 35% 95%)"/>
    <path d="M137 70 L168 78 L137 84Z" fill="hsl(38 90% 55%)"/>
    <circle cx="129" cy="69" r="3.2" fill="#12222e"/>
    <path d="M88 104 l-4 16 M112 104 l4 16" stroke="hsl(38 80% 50%)" stroke-width="4" stroke-linecap="round"/>`,
  crab: (h) => `
    <ellipse cx="104" cy="92" rx="52" ry="34" fill="hsl(${h} 70% 48%)"/>
    <path d="M60 78 Q104 52 148 78 Q104 66 60 78Z" fill="hsl(${h} 75% 58%)"/>
    <circle cx="52" cy="58" r="20" fill="hsl(${h} 72% 52%)"/><circle cx="156" cy="58" r="20" fill="hsl(${h} 72% 52%)"/>
    <path d="M52 40 l10 16 M156 40 l-10 16" stroke="hsl(${h} 60% 34%)" stroke-width="5" stroke-linecap="round"/>
    <path d="M58 118 l-22 14 M150 118 l22 14 M76 124 l-12 16 M132 124 l12 16" stroke="hsl(${h} 65% 40%)" stroke-width="6" stroke-linecap="round"/>
    <circle cx="90" cy="84" r="5" fill="#1a120b"/><circle cx="118" cy="84" r="5" fill="#1a120b"/>
    <path d="M92 104 q12 8 24 0" stroke="#1a120b" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  jelly: (h) => `
    <path d="M52 84 a52 44 0 0 1 104 0 q-13 10 -26 0 q-13 10 -26 0 q-13 10 -26 0 q-13 10 -26 0Z" fill="hsl(${h} 65% 72%)" opacity="0.92"/>
    <path d="M66 92 q-6 26 4 44 M92 96 q-4 30 4 48 M118 96 q4 30 -4 48 M142 92 q6 26 -4 44" stroke="hsl(${h} 70% 78%)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="66" r="6" fill="hsl(${h} 80% 88%)"/><circle cx="120" cy="60" r="4" fill="hsl(${h} 80% 88%)"/>
    <circle cx="94" cy="78" r="3.4" fill="#241430"/><circle cx="114" cy="78" r="3.4" fill="#241430"/>`,
  eel: (h) => `
    <path d="M28 116 Q70 60 116 84 Q156 104 178 56" stroke="hsl(${h} 75% 50%)" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M28 116 Q70 60 116 84 Q156 104 178 56" stroke="hsl(${h} 85% 66%)" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="172" cy="60" r="17" fill="hsl(${h} 78% 56%)"/>
    <path d="M184 52 l18 8 -18 8Z" fill="hsl(${h} 70% 44%)"/>
    <circle cx="168" cy="56" r="3.6" fill="#201304"/>
    <path d="M96 66 l8 -16 M118 78 l12 -12" stroke="hsl(52 95% 62%)" stroke-width="4" stroke-linecap="round"/>`,
  wreck: (h) => `
    <path d="M36 104 L172 104 L154 134 L58 134Z" fill="hsl(${h} 40% 32%)"/>
    <path d="M104 104 V34 M104 40 L142 78 L104 78 M104 52 L72 84 L104 84" stroke="hsl(${h} 35% 55%)" stroke-width="5" fill="hsl(${h} 45% 82%)" fill-opacity="0.55"/>
    <circle cx="82" cy="118" r="6" fill="hsl(48 90% 62%)"/><circle cx="106" cy="118" r="6" fill="hsl(48 90% 62%)"/><circle cx="130" cy="118" r="6" fill="hsl(48 90% 62%)"/>
    <path d="M30 140 q18 -10 36 0 t36 0 t36 0 t36 0" stroke="hsl(${h} 70% 60%)" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  siren: (h) => `
    <path d="M104 128 q-34 -18 -30 -52 q2 -22 30 -30 q28 8 30 30 q4 34 -30 52Z" fill="hsl(${h} 55% 62%)"/>
    <path d="M74 128 q30 16 60 0 l-10 22 q-20 10 -40 0Z" fill="hsl(${h} 60% 46%)"/>
    <circle cx="104" cy="58" r="24" fill="hsl(${h} 45% 84%)"/>
    <path d="M80 52 q-6 -34 24 -38 q30 4 24 38 q-4 -18 -24 -18 q-20 0 -24 18Z" fill="hsl(${h} 65% 38%)"/>
    <circle cx="95" cy="58" r="3.2" fill="#2a1020"/><circle cx="113" cy="58" r="3.2" fill="#2a1020"/>
    <ellipse cx="104" cy="72" rx="6" ry="8" fill="hsl(${h} 70% 40%)"/>
    <path d="M56 44 q8 -8 16 0 M140 34 q8 -8 16 0" stroke="hsl(${h} 80% 78%)" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  urchin: (h) => `
    ${Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const x1 = 104 + Math.cos(a) * 34, y1 = 92 + Math.sin(a) * 34;
      const x2 = 104 + Math.cos(a) * 66, y2 = 92 + Math.sin(a) * 66;
      return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke="hsl(${h} 45% 62%)" stroke-width="6" stroke-linecap="round"/>`;
    }).join('')}
    <circle cx="104" cy="92" r="38" fill="hsl(${h} 40% 30%)"/>
    <circle cx="90" cy="86" r="5" fill="hsl(48 95% 65%)"/><circle cx="118" cy="86" r="5" fill="hsl(48 95% 65%)"/>
    <path d="M92 106 q12 -8 24 0" stroke="hsl(48 90% 62%)" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  angler: (h) => `
    <ellipse cx="100" cy="98" rx="58" ry="40" fill="hsl(222 45% 26%)"/>
    <path d="M104 62 Q116 26 148 30" stroke="hsl(222 40% 40%)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="152" cy="32" r="13" fill="hsl(${h} 95% 64%)"/>
    <circle cx="152" cy="32" r="22" fill="hsl(${h} 95% 64%)" opacity="0.25"/>
    <path d="M52 104 q48 26 96 0 l-8 18 q-40 16 -80 0Z" fill="hsl(222 50% 18%)"/>
    <path d="M70 112 l6 14 M96 118 l6 14 M122 112 l6 14" stroke="hsl(45 60% 92%)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="76" cy="86" r="5" fill="hsl(${h} 90% 70%)"/>`,
  kraken: (h) => `
    <path d="M62 96 a42 52 0 0 1 84 0 l0 14 q-42 16 -84 0Z" fill="hsl(${h} 50% 46%)"/>
    <path d="M58 112 q-26 22 -12 40 M84 122 q-12 26 4 38 M124 122 q12 26 -4 38 M150 112 q26 22 12 40" stroke="hsl(${h} 55% 52%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="88" r="7" fill="hsl(48 95% 66%)"/><circle cx="120" cy="88" r="7" fill="hsl(48 95% 66%)"/>
    <circle cx="88" cy="88" r="3" fill="#170f2a"/><circle cx="120" cy="88" r="3" fill="#170f2a"/>
    <path d="M104 40 q10 14 0 26 q-10 -12 0 -26Z" fill="hsl(${h} 60% 60%)"/>`,
  admiral: (h) => `
    <path d="M64 150 v-44 q0 -22 40 -22 q40 0 40 22 v44Z" fill="hsl(${h} 45% 30%)"/>
    <path d="M104 84 v66 M78 104 h52" stroke="hsl(45 80% 58%)" stroke-width="5"/>
    <circle cx="104" cy="58" r="26" fill="hsl(${h} 30% 80%)"/>
    <path d="M66 46 q38 -30 76 0 l6 10 q-44 -14 -88 0Z" fill="hsl(${h} 55% 24%)"/>
    <circle cx="94" cy="58" r="3.4" fill="#0e1c26"/><circle cx="114" cy="58" r="3.4" fill="#0e1c26"/>
    <path d="M90 76 q14 10 28 0" stroke="hsl(${h} 30% 70%)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="118" r="7" fill="hsl(45 85% 60%)"/>`,
  bell: (h) => `
    <path d="M104 18 v14 M78 44 q26 -18 52 0 q10 40 18 62 H60 q8 -22 18 -62Z" fill="hsl(${h} 62% 46%)"/>
    <path d="M78 44 q26 -18 52 0" stroke="hsl(${h} 70% 62%)" stroke-width="7" fill="none"/>
    <rect x="54" y="104" width="100" height="14" rx="6" fill="hsl(${h} 58% 38%)"/>
    <circle cx="104" cy="132" r="14" fill="hsl(${h} 65% 52%)"/>
    <path d="M84 66 q20 12 40 0 M82 84 q22 12 44 0" stroke="hsl(${h} 45% 30%)" stroke-width="5" fill="none"/>
    <path d="M36 60 q-10 26 0 52 M172 60 q10 26 0 52" stroke="hsl(${h} 80% 72%)" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`,
  heart: (h) => `
    <path d="M104 152 C58 118 40 88 52 58 a34 34 0 0 1 52 -12 a34 34 0 0 1 52 12 c12 30 -6 60 -52 94Z" fill="hsl(${h} 65% 40%)"/>
    <path d="M66 78 q38 -30 76 0 M60 104 q44 -26 88 0" stroke="hsl(${h} 80% 66%)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="92" r="17" fill="hsl(190 90% 74%)"/>
    <circle cx="104" cy="92" r="8" fill="#0a2436"/>
    <path d="M30 140 q18 -12 36 0 t36 0 t36 0 t36 0" stroke="hsl(${h} 75% 60%)" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

export function foeArt(shape, hue) {
  const draw = FOE_ART[shape] || FOE_ART.gull;
  return `<svg class="foe-art" viewBox="0 0 208 168" aria-hidden="true">${draw(hue)}</svg>`;
}

// Card motif: a small seascape glyph chosen by kind, tinted by card hue.
export function cardArt(view) {
  const h = view.hue;
  const sky = `hsl(${h} 65% 30%)`;
  const sea = `hsl(${h} 70% 20%)`;
  const glow = `hsl(${h} 90% 68%)`;
  const lead = (view.ops && view.ops[0] && view.ops[0].op) || '';
  const byOp = {
    ember: `<path d="M54 8 q16 22 8 38 q-4 10 -14 12 q14 4 20 -8 q12 16 2 30 q-8 12 -22 10 q-18 -2 -22 -20 q-3 -16 10 -28 q-2 10 4 14 q-6 -22 14 -48Z" fill="${glow}"/>`,
    soak: `<path d="M54 8 q24 30 24 48 a24 24 0 1 1 -48 0 q0 -18 24 -48Z" fill="none" stroke="${glow}" stroke-width="7"/><path d="M40 58 q14 10 28 0" stroke="${glow}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    soakAll: `<path d="M20 30 q17 -14 34 0 t34 0 M20 52 q17 -14 34 0 t34 0 M20 74 q17 -14 34 0 t34 0" stroke="${glow}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    draw: `<rect x="26" y="18" width="42" height="58" rx="6" transform="rotate(-10 47 47)" fill="none" stroke="${glow}" stroke-width="6"/><rect x="42" y="14" width="42" height="58" rx="6" transform="rotate(9 63 43)" fill="${glow}" opacity="0.85"/>`,
    mend: `<path d="M46 14 h16 v22 h22 v16 H62 v26 H46 V52 H24 V36 h22Z" fill="${glow}"/>`,
    oil: `<path d="M54 10 l8 18 h-16Z M40 34 h28 l6 44 H34Z" fill="none" stroke="${glow}" stroke-width="6"/><circle cx="54" cy="56" r="9" fill="${glow}"/>`,
    dim: `<circle cx="54" cy="46" r="26" fill="none" stroke="${glow}" stroke-width="7"/><path d="M66 26 a26 26 0 1 0 12 34 a20 20 0 0 1 -12 -34Z" fill="${glow}"/>`,
    hitAll: `<path d="M14 66 L54 16 L94 66 M30 66 L54 34 L78 66" stroke="${glow}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
  const motif = byOp[lead] || {
    attack: `<path d="M18 62 L86 14 M74 8 l16 4 -4 16 M30 74 l12 12" stroke="${glow}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    skill: `<path d="M54 10 l30 12 v24 c0 20 -13 32 -30 40 c-17 -8 -30 -20 -30 -40 V22Z" fill="none" stroke="${glow}" stroke-width="7"/>`,
    power: `<circle cx="54" cy="46" r="17" fill="${glow}"/><path d="M54 8 v14 M54 70 v14 M16 46 h14 M78 46 h14 M27 19 l10 10 M71 73 l10 10 M81 19 L71 29 M37 73 L27 63" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>`,
  }[view.kind] || '';
  return `<svg class="card-art" viewBox="0 0 108 92" aria-hidden="true">
    <rect width="108" height="92" fill="${sky}"/>
    <circle cx="84" cy="20" r="10" fill="hsl(48 90% 78%)" opacity="0.9"/>
    <path d="M0 66 q14 -10 27 0 t27 0 t27 0 t27 0 V92 H0Z" fill="${sea}"/>
    <path d="M0 74 q14 -8 27 0 t27 0 t27 0 t27 0" stroke="${glow}" stroke-width="3" fill="none" opacity="0.7"/>
    ${motif}</svg>`;
}

export function lighthouseScene(act) {
  const deep = act === 2;
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${deep ? '#081426' : '#0d2b40'}"/>
        <stop offset="0.62" stop-color="${deep ? '#0e2c44' : '#17506b'}"/>
        <stop offset="1" stop-color="${deep ? '#123c55' : '#1f6a80'}"/>
      </linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.75"/>
        <stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${Array.from({ length: 70 }, (_, i) => {
      const x = (i * 173) % 1280, y = (i * 97) % 300, r = (i % 3) * 0.7 + 0.8;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfeef5" opacity="${0.35 + (i % 5) * 0.12}"/>`;
    }).join('')}
    <circle cx="1090" cy="105" r="44" fill="#f4ead0"/>
    <circle cx="1072" cy="92" r="40" fill="${deep ? '#0a1d33' : '#123a52'}" opacity="0.55"/>
    <polygon points="196,212 760,120 760,300" fill="url(#beam)" class="beam"/>
    <path d="M0 520 Q220 470 430 515 T900 505 T1280 525 V720 H0Z" fill="${deep ? '#07202f' : '#0a3142'}"/>
    <path d="M0 575 Q260 530 520 570 T1280 580 V720 H0Z" fill="${deep ? '#051825' : '#072634'}"/>
    ${Array.from({ length: 9 }, (_, i) =>
      `<path d="M${i * 155 - 40} ${560 + (i % 3) * 34} q40 -16 80 0 t80 0" stroke="#7fc4cf" stroke-width="3" fill="none" opacity="0.35"/>`).join('')}
    <path d="M96 540 L150 250 L206 250 L238 540Z" fill="#10222e"/>
    <path d="M118 430 L224 430 L232 492 L110 492Z" fill="#e8e2d2"/>
    <path d="M132 322 L210 322 L216 378 L126 378Z" fill="#e8e2d2"/>
    <rect x="146" y="208" width="60" height="48" rx="6" fill="#ffe9a8"/>
    <path d="M138 208 L176 172 L214 208Z" fill="#0b1c28"/>
    <rect x="166" y="470" width="22" height="40" rx="9" fill="#ffe9a8" opacity="0.9"/>
    <path d="M40 560 q60 -34 130 -8 q70 24 120 2 l14 40 H30Z" fill="#081a26"/>
  </svg>`;
}
