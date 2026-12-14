// avatars.js — رسم الفريق كرسوم توضيحية (SVG)
let n = 0;
export function avatarSVG(p = {}, opts = {}) {
  const skin = p.skin || '#F1C9A5';
  const hair = p.hair || '#2B1B12';
  const dress = p.dress || '#7B5CFA';
  const style = p.style || 'long';
  const id = 'av' + (++n);
  const back = {
    long: `<rect x="37" y="27" width="46" height="66" rx="23" fill="${hair}"/>`,
    curly: `<g fill="${hair}"><circle cx="40" cy="40" r="11"/><circle cx="80" cy="40" r="11"/><circle cx="38" cy="54" r="10"/><circle cx="82" cy="54" r="10"/><circle cx="44" cy="27" r="10"/><circle cx="76" cy="27" r="10"/><circle cx="60" cy="23" r="11"/></g>`,
    bun: `<circle cx="60" cy="22" r="11" fill="${hair}"/><rect x="39" y="30" width="42" height="34" rx="21" fill="${hair}"/>`,
    short: `<rect x="39" y="28" width="42" height="26" rx="21" fill="${hair}"/>`
  }[style] || '';
  const fringe = style === 'curly'
    ? `<path d="M39 50c0-13 9-22 21-22s21 9 21 22c-5-4-12-7-21-7s-16 3-21 7z" fill="${hair}"/>`
    : `<path d="M39 49c0-13 9-22 21-22s21 9 21 22c-6-5-12-7-21-7s-15 2-21 7z" fill="${hair}"/>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
  <defs>
    <clipPath id="${id}c"><circle cx="60" cy="60" r="60"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${dress}" stop-opacity=".26"/>
      <stop offset="1" stop-color="${dress}" stop-opacity=".07"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#${id}c)">
    <rect width="120" height="120" fill="url(#${id}g)"/>
    ${back}
    <path d="M60 70c-15 0-27 9-30 24v26h60V94c-3-15-15-24-30-24z" fill="${dress}"/>
    <path d="M60 70c-6 0-11 2-15 5 4 4 9 6 15 6s11-2 15-6c-4-3-9-5-15-5z" fill="#fff" opacity=".18"/>
    <rect x="55" y="60" width="10" height="13" rx="5" fill="${skin}"/>
    <ellipse cx="60" cy="50" rx="21" ry="23" fill="${skin}"/>
    <ellipse cx="38.5" cy="52" rx="3.6" ry="4.6" fill="${skin}"/>
    <ellipse cx="81.5" cy="52" rx="3.6" ry="4.6" fill="${skin}"/>
    ${fringe}
    <path d="M48.5 44.5c2.2-1.9 5.3-1.9 7.5 0" stroke="${hair}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M64 44.5c2.2-1.9 5.3-1.9 7.5 0" stroke="${hair}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="52.2" cy="52" rx="3.1" ry="3.7" fill="#241A16"/>
    <ellipse cx="67.8" cy="52" rx="3.1" ry="3.7" fill="#241A16"/>
    <circle cx="53.3" cy="50.7" r="1.05" fill="#fff"/>
    <circle cx="68.9" cy="50.7" r="1.05" fill="#fff"/>
    <path d="M49.2 49.2l-1.6-1.6M70.8 49.2l1.6-1.6" stroke="#241A16" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M60 55.5c-1 2.2-1.4 3.4 1 3.9" stroke="${skin}" stroke-width="0" fill="none"/>
    <path d="M57.6 56.4c.6 1.9 2 3 3.6 3" stroke="#B98165" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M54 62.4c3.4 3 8.6 3 12 0" stroke="#A8463F" stroke-width="1.9" fill="none" stroke-linecap="round"/>
    <ellipse cx="46.6" cy="58.6" rx="4.2" ry="2.5" fill="#F08A8A" opacity=".34"/>
    <ellipse cx="73.4" cy="58.6" rx="4.2" ry="2.5" fill="#F08A8A" opacity=".34"/>
  </g>
</svg>`;
}

export function avatarEl(p, cls = 'avatar') {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = avatarSVG(p);
  return d;
}
