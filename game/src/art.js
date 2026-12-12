// Original SVG creatures, drawn in code: each foe kind gets a silhouette,
// eyes and one signature feature, tinted by its hue. No image files.

function eyes(x1, x2, y, r = 7, pupil = '#10131a') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff8e7"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff8e7"/>
    <circle cx="${x1 + 2}" cy="${y + 1}" r="${r * 0.45}" fill="${pupil}"/><circle cx="${x2 + 2}" cy="${y + 1}" r="${r * 0.45}" fill="${pupil}"/>`;
}
function teeth(cx, y, n, w = 9, h = 13) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = cx - ((n - 1) * w) / 2 + i * w;
    out += `<path d="M${x - w / 2} ${y} L${x} ${y + h} L${x + w / 2} ${y} Z" fill="#fff8e7"/>`;
  }
  return out;
}

const BODIES = {
  gull: (c, d) => `
    <ellipse cx="100" cy="105" rx="52" ry="40" fill="${c}"/>
    <path d="M48 95 Q10 60 22 30 Q55 55 66 82 Z" fill="${d}"/>
    <path d="M152 95 Q190 60 178 30 Q145 55 134 82 Z" fill="${d}"/>
    <circle cx="100" cy="62" r="30" fill="${c}"/>
    <path d="M100 70 L138 80 L100 90 Z" fill="#e9c46a"/>
    ${eyes(88, 108, 56, 6)}
    <path d="M78 140 l-6 22 M122 140 l6 22" stroke="#e9c46a" stroke-width="5" stroke-linecap="round"/>`,
  crab: (c, d) => `
    <ellipse cx="100" cy="112" rx="62" ry="42" fill="${c}"/>
    <circle cx="34" cy="74" r="26" fill="${d}"/><circle cx="166" cy="74" r="26" fill="${d}"/>
    <path d="M34 52 L20 30 M166 52 L180 30" stroke="${d}" stroke-width="9" stroke-linecap="round"/>
    <path d="M45 145 l-26 18 M70 152 l-14 20 M130 152 l14 20 M155 145 l26 18" stroke="${d}" stroke-width="7" stroke-linecap="round"/>
    <path d="M84 78 v-24 M116 78 v-24" stroke="${d}" stroke-width="6"/>
    ${eyes(84, 116, 48, 8)}
    <path d="M78 122 q22 12 44 0" stroke="#10131a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  eel: (c, d) => `
    <path d="M30 160 Q60 90 95 120 T150 60 Q165 35 150 22" stroke="${c}" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M30 160 Q60 90 95 120 T150 60" stroke="${d}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".55"/>
    <circle cx="148" cy="30" r="17" fill="#ffe9a3"/>
    <circle cx="148" cy="30" r="30" fill="#ffe9a3" opacity=".22"/>
    ${eyes(138, 160, 52, 6)}
    ${teeth(149, 72, 4, 8, 10)}`,
  wreck: (c, d) => `
    <path d="M55 170 L68 70 L100 45 L132 70 L145 170 Z" fill="${c}"/>
    <path d="M68 70 L40 110 M132 70 L162 105" stroke="${d}" stroke-width="13" stroke-linecap="round"/>
    <path d="M100 45 V12 M100 20 L132 34 L100 44" stroke="${d}" stroke-width="6" fill="${d}"/>
    <rect x="76" y="88" width="48" height="34" rx="6" fill="#10131a" opacity=".55"/>
    ${eyes(88, 112, 102, 7, '#ffd166')}
    ${teeth(100, 140, 5, 10, 12)}
    <path d="M60 160 q40 14 80 0" stroke="${d}" stroke-width="8" fill="none"/>`,
  jelly: (c, d) => `
    <path d="M42 105 Q42 38 100 38 Q158 38 158 105 Q130 92 100 105 Q70 92 42 105 Z" fill="${c}" opacity=".92"/>
    <path d="M60 105 q-8 34 4 58 M85 108 q-4 36 6 60 M115 108 q4 36 -6 60 M140 105 q8 34 -4 58"
      stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="78" cy="70" r="9" fill="#ffffff" opacity=".35"/><circle cx="126" cy="58" r="6" fill="#ffffff" opacity=".3"/>
    ${eyes(84, 116, 82, 7)}
    <ellipse cx="100" cy="97" rx="9" ry="6" fill="#10131a"/>`,
  keeper: (c, d) => `
    <path d="M62 172 L74 82 Q100 62 126 82 L138 172 Z" fill="${c}"/>
    <circle cx="100" cy="58" r="27" fill="#e8c39e"/>
    <path d="M70 52 Q100 22 130 52 L136 40 Q100 8 64 40 Z" fill="${d}"/>
    ${eyes(90, 110, 56, 5.5, '#7f1d1d')}
    <path d="M88 76 q12 7 24 0" stroke="#10131a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="136" y="96" width="26" height="34" rx="5" fill="#2b2d42"/>
    <circle cx="149" cy="113" r="9" fill="#ffb703"/>
    <circle cx="149" cy="113" r="20" fill="#ffb703" opacity=".2"/>
    <path d="M74 100 L48 132" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`,
  siren: (c, d) => `
    <path d="M100 172 Q66 130 78 92 Q60 60 100 34 Q140 60 122 92 Q134 130 100 172 Z" fill="${c}"/>
    <path d="M78 60 Q48 44 40 16 Q70 24 84 44 Z M122 60 Q152 44 160 16 Q130 24 116 44 Z" fill="${d}"/>
    <circle cx="100" cy="66" r="25" fill="#cfe8e2"/>
    ${eyes(90, 110, 62, 6, '#5a189a')}
    <ellipse cx="100" cy="82" rx="8" ry="11" fill="#10131a"/>
    <path d="M74 118 q26 16 52 0 M80 140 q20 12 40 0" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  knight: (c, d) => `
    <path d="M58 172 L64 78 Q100 52 136 78 L142 172 Z" fill="${c}"/>
    <path d="M64 78 Q100 40 136 78 L128 96 Q100 76 72 96 Z" fill="${d}"/>
    <rect x="82" y="84" width="36" height="10" rx="5" fill="#10131a"/>
    <circle cx="92" cy="89" r="3.5" fill="#ffd166"/><circle cx="108" cy="89" r="3.5" fill="#ffd166"/>
    <path d="M142 110 L184 66" stroke="#d9d9d9" stroke-width="8" stroke-linecap="round"/>
    <path d="M184 66 l10 -16 -4 20 Z" fill="#f1fa8c"/>
    <circle cx="76" cy="128" r="13" fill="${d}"/><circle cx="124" cy="140" r="16" fill="${d}"/>
    <circle cx="100" cy="116" r="10" fill="${d}"/>`,
  admiral: (c, d) => `
    <path d="M56 172 L70 84 Q100 64 130 84 L144 172 Z" fill="${c}"/>
    <circle cx="100" cy="60" r="27" fill="#b8c7d9"/>
    <path d="M64 48 Q100 18 136 48 L130 34 Q100 10 70 34 Z" fill="${d}"/>
    <circle cx="100" cy="30" r="7" fill="#e9c46a"/>
    ${eyes(90, 110, 58, 5.5, '#ffd166')}
    <path d="M84 80 q16 10 32 0" stroke="#10131a" stroke-width="5" fill="none"/>
    <path d="M70 110 h60 M72 132 h56" stroke="#e9c46a" stroke-width="6"/>
    <path d="M130 96 L168 70 M70 96 L34 118" stroke="${c}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="172" cy="66" r="10" fill="#e9c46a"/>`,
  mother: (c, d) => `
    <path d="M24 166 Q50 96 92 124 T158 70 Q176 44 158 26" stroke="${c}" stroke-width="44" fill="none" stroke-linecap="round"/>
    <path d="M24 166 Q50 96 92 124 T158 70" stroke="${d}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".5"/>
    <circle cx="40" cy="140" r="10" fill="#ffe9a3"/><circle cx="96" cy="118" r="8" fill="#ffe9a3"/>
    ${eyes(146, 170, 52, 7, '#7f1d1d')}
    ${teeth(158, 74, 5, 9, 13)}`,
  pyre: (c, d) => `
    <path d="M64 172 L76 88 Q100 68 124 88 L136 172 Z" fill="${c}"/>
    <path d="M100 8 Q126 44 112 70 Q100 56 88 70 Q74 44 100 8 Z" fill="#ffb703"/>
    <path d="M100 30 Q114 52 104 68 Q96 56 90 66 Q84 48 100 30 Z" fill="#fb8500"/>
    <circle cx="100" cy="86" r="24" fill="#f4e1c1"/>
    ${eyes(91, 109, 84, 5.5, '#9d0208')}
    <path d="M90 102 q10 6 20 0" stroke="#10131a" stroke-width="4" fill="none"/>
    <path d="M76 118 L44 146 M124 118 L156 146" stroke="${c}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="42" cy="150" r="12" fill="#fb8500" opacity=".85"/><circle cx="158" cy="150" r="12" fill="#fb8500" opacity=".85"/>`,
  boss: (c, d) => `
    <path d="M100 182 Q30 150 38 92 Q44 40 100 30 Q156 40 162 92 Q170 150 100 182 Z" fill="${c}"/>
    <path d="M52 150 q-30 16 -38 34 M148 150 q30 16 38 34 M76 168 q-16 14 -18 26 M124 168 q16 14 18 26"
      stroke="${d}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M58 66 Q34 40 44 14 Q66 34 70 56 Z M142 66 Q166 40 156 14 Q134 34 130 56 Z" fill="${d}"/>
    <circle cx="100" cy="84" r="17" fill="#fff8e7"/><circle cx="100" cy="86" r="8" fill="#10131a"/>
    <circle cx="64" cy="104" r="10" fill="#fff8e7"/><circle cx="64" cy="105" r="4.5" fill="#10131a"/>
    <circle cx="136" cy="104" r="10" fill="#fff8e7"/><circle cx="136" cy="105" r="4.5" fill="#10131a"/>
    <path d="M62 138 Q100 162 138 138 Q100 150 62 138 Z" fill="#10131a"/>
    ${teeth(100, 141, 7, 10, 14)}
    <circle cx="100" cy="46" r="8" fill="#ffd166"/><circle cx="100" cy="46" r="18" fill="#ffd166" opacity=".2"/>`,
};

export function foeArt(foe, size = 190) {
  const c = `hsl(${foe.hue} 55% 52%)`;
  const d = `hsl(${foe.hue} 60% 34%)`;
  const body = (BODIES[foe.kind] || BODIES.jelly)(c, d);
  return `<svg class="foe-art" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${foe.name}">${body}</svg>`;
}

export function keeperArt(size = 190) {
  return `<svg class="foe-art" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="The Keeper">
    <path d="M58 184 L72 92 Q100 70 128 92 L142 184 Z" fill="#14532d"/>
    <path d="M72 92 Q100 70 128 92 L124 184 L76 184 Z" fill="#166534"/>
    <circle cx="100" cy="64" r="28" fill="#e8c39e"/>
    <path d="M68 58 Q100 24 132 58 L140 42 Q100 6 60 42 Z" fill="#92400e"/>
    ${eyes(90, 110, 62, 5.5)}
    <path d="M89 82 q11 7 22 0" stroke="#10131a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M128 104 L156 128" stroke="#14532d" stroke-width="14" stroke-linecap="round"/>
    <rect x="146" y="118" width="30" height="40" rx="6" fill="#2b2d42"/>
    <circle cx="161" cy="138" r="11" fill="#ffb703"/>
    <circle cx="161" cy="138" r="24" fill="#ffb703" opacity=".22"/>
    <path d="M72 104 L44 140" stroke="#14532d" stroke-width="14" stroke-linecap="round"/>
    <path d="M44 140 q-8 18 8 24" stroke="#d9d9d9" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;
}
