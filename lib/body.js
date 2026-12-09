// A simple front-view figure. Each painful area is a shape with data-area.
// `fills` maps area id -> CSS color (or undefined for neutral).

export function bodySVG(fills = {}, { clickable = false, labels = true } = {}) {
  const f = (a) => fills[a] || 'var(--body)';
  const cls = clickable ? 'area clickable' : 'area';
  const label = (x, y, t, anchor = 'middle') =>
    labels ? `<text x="${x}" y="${y}" text-anchor="${anchor}" class="body-label">${t}</text>` : '';
  return `
<svg viewBox="0 0 240 300" class="body" role="img" aria-label="Body areas">
  <circle cx="120" cy="34" r="22" fill="var(--body-neutral)"/>
  <!-- arms (neutral) -->
  <rect x="58" y="80" width="16" height="92" rx="8" fill="var(--body-neutral)"/>
  <rect x="166" y="80" width="16" height="92" rx="8" fill="var(--body-neutral)"/>
  <!-- legs (neutral) -->
  <rect x="92" y="214" width="24" height="78" rx="10" fill="var(--body-neutral)"/>
  <rect x="124" y="214" width="24" height="78" rx="10" fill="var(--body-neutral)"/>

  <rect class="${cls}" data-area="neck" x="111" y="55" width="18" height="16" rx="4" fill="${f('neck')}"><title>Neck</title></rect>
  <rect class="${cls}" data-area="shoulders" x="62" y="70" width="116" height="20" rx="10" fill="${f('shoulders')}"><title>Shoulders</title></rect>
  <rect class="${cls}" data-area="upperBack" x="84" y="92" width="72" height="52" rx="6" fill="${f('upperBack')}"><title>Upper back</title></rect>
  <rect class="${cls}" data-area="lowerBack" x="86" y="146" width="68" height="36" rx="6" fill="${f('lowerBack')}"><title>Lower back</title></rect>
  <rect class="${cls}" data-area="hips" x="82" y="184" width="76" height="32" rx="12" fill="${f('hips')}"><title>Hips &amp; legs</title></rect>
  <circle class="${cls}" data-area="wrists" cx="66" cy="184" r="12" fill="${f('wrists')}"><title>Wrists &amp; forearms</title></circle>
  <circle class="${cls}" data-area="wrists" cx="174" cy="184" r="12" fill="${f('wrists')}"><title>Wrists &amp; forearms</title></circle>

  ${label(200, 66, 'Neck', 'start')}
  ${label(120, 123, 'Upper back')}
  ${label(120, 168, 'Lower back')}
  ${label(120, 204, 'Hips')}
  ${label(20, 204, 'Wrists', 'start')}
</svg>`;
}

export function painColor(v) {
  if (!v) return undefined;
  const a = 0.25 + 0.075 * v; // 0.325 .. 1
  return `rgba(232, 110, 60, ${a.toFixed(2)})`;
}
