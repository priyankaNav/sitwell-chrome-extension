// Hand-made line drawings for every stretch.
// Each stretch has a view ('s' = side, facing right; 'f' = front) and two frames:
// a = starting position (defaults to neutral sitting), b = the stretch.
// The figure alternates between them. Worked areas are drawn in the accent colour.

const S0 = {
  h: [84, 40], n: [83, 58], m: [81, 86], p: [80, 114],
  aN: [[83, 64], [92, 90], [112, 104]],
  aF: [[81, 64], [88, 90], [106, 102]],
  lN: [[80, 114], [124, 112], [124, 172], [138, 174]],
  lF: [[78, 114], [118, 112], [118, 172], [132, 174]],
};
const F0 = {
  h: [100, 36], n: [100, 54], m: [100, 84], p: [100, 112],
  aL: [[78, 62], [72, 90], [84, 110]],
  aR: [[122, 62], [128, 90], [116, 110]],
  lL: [[90, 114], [86, 128], [86, 178], [80, 180]],
  lR: [[110, 114], [114, 128], [114, 178], [120, 180]],
};
const S = (o) => ({ ...S0, ...o });
const F = (o) => ({ ...F0, ...o });
const arr = (d) => ({ d });

export const POSES = {
  'chin-tuck': { v: 's', a: S({ h: [92, 42], n: [86, 59] }), b: S({ h: [81, 40], n: [82, 58], arrows: [arr('M108 30 L94 30')] }) },
  'neck-side': { v: 'f', b: F({ h: [84, 42], n: [99, 55], aR: [[122, 62], [130, 90], [132, 116]], arrows: [arr('M114 16 Q96 10 82 20')] }) },
  'neck-turn': { v: 'f', b: F({ face: -1, arrows: [arr('M116 14 Q100 6 84 14')] }) },
  'look-pocket': { v: 'f', b: F({ h: [92, 42], face: -1, arrows: [arr('M108 20 Q100 26 92 22')] }) },

  'shoulder-rolls': { v: 's', b: S({ n: [83, 56], aN: [[80, 58], [86, 86], [108, 100]], aF: [[78, 58], [82, 86], [102, 98]], arrows: [arr('M96 52 A12 12 0 1 0 98 72')] }) },
  'cross-body': { v: 'f', b: F({ aR: [[122, 62], [98, 70], [72, 66]], aL: [[78, 62], [70, 86], [96, 72]] }) },
  'chest-open': { v: 's', b: S({ h: [88, 40], n: [86, 58], m: [84, 86], aN: [[86, 64], [74, 88], [62, 106]], aF: [[84, 64], [72, 88], [60, 104]], arrows: [arr('M104 82 L112 70')] }) },
  'reach-up': { v: 'f', b: F({ aL: [[78, 62], [86, 36], [96, 12]], aR: [[122, 62], [114, 36], [104, 12]], arrows: [arr('M146 62 L146 30')] }) },

  'blade-squeeze': { v: 's', b: S({ aN: [[82, 64], [72, 88], [88, 104]], aF: [[80, 64], [70, 88], [86, 102]], arrows: [arr('M70 66 L56 66')] }) },
  'cat-cow': {
    v: 's',
    a: S({ h: [94, 40], n: [88, 58], m: [84, 86], aN: [[88, 64], [104, 88], [122, 108]], aF: [[86, 64], [100, 88], [118, 108]] }),
    b: S({ h: [102, 72], n: [94, 64], m: [80, 84], aN: [[94, 70], [108, 92], [122, 108]], aF: [[92, 70], [104, 92], [118, 108]], arrows: [arr('M62 70 Q56 86 64 100')] }),
  },
  'chair-extension': { v: 's', b: S({ h: [70, 34], n: [74, 52], m: [78, 84], aN: [[75, 58], [94, 44], [76, 30]], aF: [[73, 58], [90, 40], [74, 28]], arrows: [arr('M98 22 Q86 12 72 14')] }) },
  'seated-twist': { v: 'f', b: F({ face: -1, aL: [[86, 62], [72, 88], [70, 114]], aR: [[116, 62], [102, 88], [86, 104]], arrows: [arr('M130 46 Q102 34 76 46')] }) },
  'side-reach': { v: 'f', b: F({ h: [82, 38], n: [88, 56], m: [96, 86], aR: [[110, 60], [102, 32], [80, 18]], aL: [[70, 64], [70, 92], [78, 114]], arrows: [arr('M120 28 Q104 10 82 10')] }) },

  'pelvic-tilt': {
    v: 's',
    a: S({ m: [74, 88], n: [82, 60], h: [86, 42], p: [82, 116] }),
    b: S({ m: [86, 86], n: [84, 58], p: [78, 114], arrows: [arr('M66 124 Q58 110 66 98')] }),
  },
  'knee-hug': { v: 's', b: S({ lN: [[80, 114], [106, 78], [118, 110], [130, 110]], aN: [[83, 64], [100, 82], [112, 84]], aF: [[81, 64], [96, 84], [108, 86]] }) },
  'forward-lean': { v: 's', b: S({ n: [116, 110], m: [98, 104], h: [124, 128], aN: [[114, 112], [116, 138], [118, 164]], aF: [[112, 112], [112, 138], [114, 162]], arrows: [arr('M96 60 Q114 64 122 82')] }) },

  'figure-4': { v: 'f', b: F({ lR: [[110, 114], [138, 110], [92, 124], [84, 122]], arrows: [arr('M150 40 L150 64')] }) },
  'hamstring': { v: 's', b: S({ h: [114, 46], n: [104, 62], m: [92, 88], aN: [[104, 68], [116, 96], [128, 126]], aF: [[102, 68], [112, 96], [122, 124]], lN: [[80, 114], [120, 140], [158, 170], [162, 158]], arrows: [arr('M120 34 Q132 40 136 54')] }) },
  'inner-thigh': {
    v: 'f',
    b: F({
      lL: [[90, 114], [64, 128], [62, 178], [56, 180]], lR: [[110, 114], [136, 128], [138, 178], [144, 180]],
      aL: [[78, 64], [68, 94], [66, 124]], aR: [[122, 64], [132, 94], [134, 124]],
      arrows: [arr('M52 128 L40 128'), arr('M148 128 L160 128')],
    }),
  },
  'marching': { v: 's', b: S({ lN: [[80, 114], [120, 98], [124, 156], [138, 158]], arrows: [arr('M140 112 L140 94')] }) },

  'wrist-flexor': { v: 's', b: S({ aN: [[83, 64], [108, 70], [134, 72], [138, 58]], aF: [[81, 64], [102, 84], [136, 62]] }) },
  'wrist-extensor': { v: 's', b: S({ aN: [[83, 64], [108, 70], [134, 72], [136, 88]], aF: [[81, 64], [102, 88], [132, 86]] }) },
  'fist-fan': {
    v: 'f',
    a: F({ aL: [[78, 62], [70, 90], [80, 70]], aR: [[122, 62], [130, 90], [120, 70]] }),
    b: F({ aL: [[78, 62], [70, 90], [80, 70]], aR: [[122, 62], [130, 90], [120, 70]], spread: true }),
  },
  'wrist-circles': {
    v: 'f',
    b: F({ aL: [[78, 62], [70, 90], [80, 76]], aR: [[122, 62], [130, 90], [120, 76]], arrows: [arr('M66 72 A10 10 0 1 1 72 88'), arr('M134 72 A10 10 0 1 0 128 88')] }),
  },
  'prayer': {
    v: 'f',
    a: F({ aL: [[78, 62], [78, 90], [98, 76]], aR: [[122, 62], [122, 90], [102, 76]], palms: true }),
    b: F({ aL: [[78, 62], [70, 98], [98, 100]], aR: [[122, 62], [130, 98], [102, 100]], palms: true, arrows: [arr('M150 70 L150 98')] }),
  },
};

const AREA_TAGS = {
  neck: ['neck'], shoulders: ['shoulders', 'upperArm'], upperBack: ['spineU'],
  lowerBack: ['spineL'], wrists: ['forearm'], hips: ['thigh'],
};

const pts = (a) => a.map((q) => q.join(',')).join(' ');

function drawPose(p, view, hl) {
  const seg = (a, tag, cls = '') => `<polyline points="${pts(a)}" class="seg ${hl.has(tag) ? 'hl' : ''} ${cls}"/>`;
  const arm = (a, cls = '') =>
    seg(a.slice(0, 2), 'upperArm', cls) + seg(a.slice(1), 'forearm', cls) +
    `<circle cx="${a[a.length - 1][0]}" cy="${a[a.length - 1][1]}" r="4" class="hand ${hl.has('forearm') ? 'hl' : ''} ${cls}"/>` +
    (p.spread ? fingers(a[a.length - 1]) : '');
  const leg = (l, cls = '') => seg(l.slice(0, 2), 'thigh', cls) + seg(l.slice(1), 'shin', cls);
  const out = [];

  if (view === 's') {
    if (p.lF) out.push(leg(p.lF, 'far'));
    if (p.aF) out.push(arm(p.aF, 'far'));
    out.push(leg(p.lN));
  } else {
    out.push(leg(p.lL), leg(p.lR));
  }
  out.push(seg([p.p, p.m], 'spineL'), seg([p.m, p.n], 'spineU'));
  if (view === 'f') out.push(seg([p.aL[0], p.n, p.aR[0]], 'shoulders'));
  // neck: from the bottom of the head to the neck point
  const [hx, hy] = p.h;
  const dx = p.n[0] - hx, dy = p.n[1] - hy, len = Math.hypot(dx, dy) || 1;
  out.push(seg([[hx + (dx / len) * 12, hy + (dy / len) * 12], p.n], 'neck'));
  if (view === 's') out.push(arm(p.aN));
  else out.push(arm(p.aL), arm(p.aR));
  out.push(`<circle cx="${hx}" cy="${hy}" r="12" class="head"/>`);
  if (view === 's') out.push(`<circle cx="${hx + 6}" cy="${hy - 2}" r="1.6" class="eye"/>`);
  if (view === 'f') {
    const f = p.face || 0;
    out.push(`<circle cx="${hx - 4 + f * 4}" cy="${hy - 2}" r="1.6" class="eye"/><circle cx="${hx + 4 + f * 4}" cy="${hy - 2}" r="1.6" class="eye"/>`);
  }
  for (const a of p.arrows || []) out.push(`<path d="${a.d}" class="arrow" marker-end="url(#sw-ah)"/>`);
  return out.join('');
}

function fingers([x, y]) {
  return [-50, -20, 10, 40]
    .map((deg) => {
      const r = (deg - 90) * (Math.PI / 180);
      return `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(r) * 13).toFixed(1)}" y2="${(y + Math.sin(r) * 13).toFixed(1)}" class="finger"/>`;
    })
    .join('');
}

function chair(view) {
  return view === 's'
    ? '<g class="chair"><line x1="60" y1="120" x2="132" y2="120"/><line x1="62" y1="120" x2="56" y2="46"/><line x1="66" y1="120" x2="66" y2="188"/><line x1="128" y1="120" x2="128" y2="188"/></g>'
    : '<g class="chair"><line x1="66" y1="118" x2="134" y2="118"/><line x1="70" y1="118" x2="70" y2="188"/><line x1="130" y1="118" x2="130" y2="188"/></g>';
}

/** Returns an SVG drawing for a stretch. animate=true alternates start/stretch frames. */
export function stretchSVG(stretch, { animate = true } = {}) {
  const P = POSES[stretch.id];
  if (!P) return '';
  const hl = new Set(stretch.areas.flatMap((a) => AREA_TAGS[a] || []));
  const a = P.a || (P.v === 's' ? S0 : F0);
  const defs =
    '<defs><marker id="sw-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ahead"/></marker></defs>';
  const frames = animate
    ? `<g class="fa">${drawPose(a, P.v, hl)}</g><g class="fb">${drawPose(P.b, P.v, hl)}</g>`
    : `<g>${drawPose(P.b, P.v, hl)}</g>`;
  return `<svg viewBox="0 0 200 200" class="stretch-fig ${animate ? 'animate' : ''}" role="img" aria-label="${stretch.name} illustration">${defs}${chair(P.v)}${frames}</svg>`;
}
