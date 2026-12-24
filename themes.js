// Everything that differs between themes lives here and in the [data-theme] blocks of style.css.
// To add one: copy an entry, give it 12 characters (first five are people with skin tones), and add its colours.
// particles: "snow" or "rally" (the animated match in rally.js).
const people = true;
const THEMES = {
  padel: {
    label: 'Padel club', color: '#22262e', name: 'Padel tournament', heading: 'Padel tournament',
    crew: ['beard-1', 'curls-4', 'ball', 'headband-2', 'bun-3', 'bulldog'],
    cast: [
      { id: 'headband', name: 'Headband', tones: people }, { id: 'visor', name: 'Visor and ponytail', tones: people }, { id: 'curls', name: 'Curls', tones: people },
      { id: 'beard', name: 'Beard and cap', tones: people }, { id: 'bun', name: 'Bun and glasses', tones: people },
      { id: 'bull', name: 'Bull' }, { id: 'ball', name: 'Padel ball' }, { id: 'bulldog', name: 'Bulldog' }, { id: 'flamingo', name: 'Flamingo' },
      { id: 'racket', name: 'Racket' }, { id: 'lemon', name: 'Lemon' }, { id: 'parrot', name: 'Parrot' }
    ],
    bottom: n => `${n} are on ball duty`, hideBottom: 'Hide ball duty', lastLabel: 'Ball duty',
    lastIcon: '<circle cx="12" cy="12" r="10" fill="#c7da28" stroke="#14264f" stroke-width="1.500"/><path d="M4.500 6q6 3 4 14M19.500 18q-6-3-4-14" fill="none" stroke="#fff" stroke-width="2"/>',
    particles: 'rally', view: () => innerWidth < 700 ? '130 540 1340 360' : '0 0 1600 900',
    // The top of a net: white tape with mesh below
    strip: w => `<defs><pattern id="mesh" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0h12M0 0v12" stroke="#fff" stroke-width="1.500" opacity=".28"/></pattern></defs><rect y="8" width="${w}" height="18" fill="url(#mesh)"/><rect width="${w}" height="9" fill="#fff"/>`,
    // An indoor club with one glass court. The players are added by rally.js.
    scene: () => {
      const n = (c, f) => Array.from({ length: c }, (_, i) => f(i)).join('');
      return `<rect width="1600" height="150" fill="#1d2128"/>${n(6, i => `<path d="M${-60 + i * 344} 700V210q0-60 172-120t172 120V700" fill="none" stroke="#353c47" stroke-width="13"/>`)}<path d="M0 210H1600" stroke="#353c47" stroke-width="9"/>
        ${n(5, i => `<rect x="${60 + i * 320}" y="36" width="200" height="9" rx="4" fill="#eef4ff"/>`)}
        <rect y="700" width="1600" height="200" fill="#363d48"/><path d="M190 762H1410L1510 892H90Z" fill="#1b62d1"/><path d="M190 762H1410L1420 775H180Z" fill="#1652b3"/>
        <path d="M424 762L376 892M1176 762L1224 892M400 827H1200" stroke="#fff" stroke-width="5" fill="none"/>
        <rect x="190" y="628" width="1220" height="134" fill="#dce8ff" opacity=".1"/><path d="${n(62, i => `M${190 + i * 20} 588V628`)}M190 601H1410M190 614H1410" stroke="#6c7889" stroke-width="1.500"/>
        <path d="M190 588L90 520V892L190 762ZM1410 588L1510 520V892L1410 762Z" fill="#dce8ff" opacity=".08"/>
        <path d="M190 588H1410M190 628H1410${n(11, i => `M${190 + i * 122} 588V762`)}M190 588L90 520V892M1410 588L1510 520V892M190 628L90 575M1410 628L1510 575" stroke="#11141a" stroke-width="6" fill="none"/>`;
    }
  },
  christmas: {
    label: 'Christmas', color: '#0c2430', name: 'Christmas padel', heading: 'Christmas padel tournament',
    crew: ['santa-1', 'elfcurls-4', 'reindeer', 'elf-2', 'mrsclaus-3', 'penguin'],
    cast: [
      { id: 'elf', name: 'Elf', tones: people }, { id: 'elfplaits', name: 'Elf with plaits', tones: people }, { id: 'elfcurls', name: 'Elf with curls', tones: people },
      { id: 'santa', name: 'Santa', tones: people }, { id: 'mrsclaus', name: 'Mrs Claus', tones: people },
      { id: 'reindeer', name: 'Reindeer' }, { id: 'snowman', name: 'Snowman' }, { id: 'gingerbread', name: 'Gingerbread' }, { id: 'penguin', name: 'Penguin' },
      { id: 'bear', name: 'Polar bear' }, { id: 'pudding', name: 'Christmas pudding' }, { id: 'robin', name: 'Robin' }
    ],
    bottom: n => `${n} are on the naughty list`, hideBottom: 'Hide the naughty list', lastLabel: 'Lump of coal',
    lastIcon: '<path d="M3 15l3-8 7-4 7 5 2 8-6 5H7z" fill="#27343b"/><path d="M6 7l7 3 7-2M13 10l-2 11" stroke="#5c6f79" stroke-width="1.500" fill="none"/>',
    particles: 'snow', view: () => '0 0 1600 420',
    // Fairy lights
    strip(w) {
      const cols = ['#f6c64f', '#e2485a', '#4fc38f', '#7db8f5']; let d = 'M0 6', b = '';
      for (let i = 0; i < w / 62; i++) { const x = i * 62; d += 'q31 26 62 0'; b += `<g class="b" style="animation-delay:${-(i % 4) * .8}s" fill="${cols[i % 4]}"><rect x="${x + 28}" y="17" width="6" height="5" fill="#4a6470"/><ellipse cx="${x + 31}" cy="29" rx="5.500" ry="8"/></g>`; }
      return `<path d="${d}" fill="none" stroke="#4a6470" stroke-width="2"/>${b}`;
    },
    scene: () => `<path d="M0 250Q260 120 560 220T1130 190T1600 230V420H0Z" fill="#1d4550"/><g fill="#0b2a2c">${Array.from({ length: 34 }, (_, i) => { const x = i * 49 + (i * 37 % 23), h = 90 + i * 53 % 80, y = 352; return `<path d="M${x} ${y - h}l${h * .16} ${h * .32}h-${h * .07}l${h * .16} ${h * .3}h-${h * .08}l${h * .17} ${h * .38}H${x - h * .34}l${h * .17}-${h * .38}h-${h * .08}l${h * .16}-${h * .3}h-${h * .07}z"/>`; }).join('')}</g>
      <path d="M0 330Q320 230 720 318T1600 290V420H0Z" fill="#b9d3dd"/><path d="M0 372Q460 300 900 366T1600 346V420H0Z" fill="#e9f3f6"/>`
  }
};
let currentTheme = 'padel';
