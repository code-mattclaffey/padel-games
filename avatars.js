// Avatars. Stored as "character-tone", for example "elf-3". Each theme has its own cast in
// themes.js, matched by position, so switching theme swaps the elf for the headband player and so on.
// Skin tone only applies to the people; the animals and treats ignore it.
const TONES = [
  { skin: '#fbdcc4', shade: '#eab899', hair: '#d9a441' },
  { skin: '#efc19a', shade: '#d99e72', hair: '#8a4b25' },
  { skin: '#d29a6a', shade: '#b67a4b', hair: '#2f1d16' },
  { skin: '#a56a3f', shade: '#87512c', hair: '#241611' },
  { skin: '#6f432a', shade: '#55301c', hair: '#170f0c' }
];
const BACKS = ['#ffd978', '#a9dcc6', '#f5b3b0', '#b9d5f5', '#e2c5ee', '#ffc79a', '#c9e39a'];

const eyes = (y, dx = 10, c = '#23191a') =>
  `<circle cx="${50 - dx}" cy="${y}" r="3.2" fill="${c}"/><circle cx="${50 + dx}" cy="${y}" r="3.2" fill="${c}"/>`;
const smile = (y, w = 9, c = '#23191a') =>
  `<path d="M${50 - w} ${y}q${w} ${w} ${w * 2} 0" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
const cheeks = (y, dx = 16) =>
  `<g fill="#e8564f" opacity=".38"><circle cx="${50 - dx}" cy="${y}" r="4.5"/><circle cx="${50 + dx}" cy="${y}" r="4.5"/></g>`;
const santaHat =
  `<path d="M26 40Q30 10 56 12Q78 14 84 42L78 45Q72 32 66 28L74 40Z" fill="#cf2f3f"/><rect x="22" y="35" width="56" height="11" rx="5.5" fill="#fff"/><circle cx="82" cy="46" r="6.5" fill="#fff"/>`;

function elf(t, hairBack, hairFront) {
  return `${hairBack}<path d="M28 82q22-12 44 0l6 20H22z" fill="#23805a"/><path d="M34 80l8 9 8-7 8 7 8-9q-16-7-32 0z" fill="#f2c14b"/>
  <path d="M29 52L9 42q3 18 21 21zM71 52l20-10q-3 18-21 21z" fill="${t.skin}"/><path d="M27 55l-11-7q3 9 11 11zM73 55l11-7q-3 9-11 11z" fill="${t.shade}"/>
  <circle cx="50" cy="56" r="23" fill="${t.skin}"/>${hairFront}
  <path d="M25 44Q30 24 54 6q-1 9 5 14 14 10 16 24-25-9-50 0z" fill="#23805a"/><path d="M24 45q26-11 52 0l-1 6q-25-10-50 0z" fill="#d8394a"/><circle cx="55" cy="8" r="5" fill="#f2c14b"/>
  ${eyes(57, 9)}${cheeks(65, 14)}<path d="M48 62q2 2 4 0" fill="none" stroke="${t.shade}" stroke-width="2.4" stroke-linecap="round"/>${smile(67, 7)}`;
}

const DRAW = {
  elf: t => elf(t, '', `<path d="M29 48q3 10 1 14-5-8-1-14zM71 48q-3 10-1 14 5-8 1-14z" fill="${t.hair}"/>`),
  elfplaits: t => elf(t, '', `<path d="M27 50q-3 14 1 20l-5 6 5 5-3 8 8-3 0-16-3-20zM73 50q3 14-1 20l5 6-5 5 3 8-8-3 0-16 3-20z" fill="${t.hair}"/><circle cx="29" cy="83" r="3.4" fill="#d8394a"/><circle cx="71" cy="83" r="3.4" fill="#d8394a"/>`),
  elfcurls: t => elf(t, `<g fill="${t.hair}"><circle cx="26" cy="50" r="10"/><circle cx="74" cy="50" r="10"/><circle cx="23" cy="64" r="10"/><circle cx="77" cy="64" r="10"/><circle cx="29" cy="76" r="9"/><circle cx="71" cy="76" r="9"/></g>`, ''),
  santa: t => `<path d="M22 86q28-16 56 0l5 16H17z" fill="#cf2f3f"/><circle cx="50" cy="52" r="24" fill="${t.skin}"/>
    <path d="M25 52q0 38 25 42 25-4 25-42-6 9-13 8-12-6-24 0-7 1-13-8z" fill="#fff"/>${santaHat}
    ${eyes(53, 9)}${cheeks(59, 15)}<path d="M50 63q-6-6-14 1 7 7 14 2 7 5 14-2-8-7-14-1z" fill="#e6edf1"/><circle cx="50" cy="60" r="4" fill="${t.shade}"/><path d="M45 71q5 4 10 0" fill="none" stroke="#a02b36" stroke-width="2.6" stroke-linecap="round"/>`,
  mrsclaus: t => `<circle cx="50" cy="19" r="11" fill="#eef2f5"/><path d="M22 86q28-16 56 0l5 16H17z" fill="#cf2f3f"/><path d="M36 82q14 12 28 0l-4-6H40z" fill="#fff"/>
    <circle cx="50" cy="48" r="28" fill="#eef2f5"/><circle cx="50" cy="55" r="22" fill="${t.skin}"/><path d="M27 52q4-22 23-22t23 22q-14-2-23-14-9 12-23 14z" fill="#eef2f5"/>
    <g fill="#23805a"><path d="M66 27q8-10 14-3-4 8-14 3zM66 27q-2-12 7-13 3 8-7 13z"/></g><circle cx="67" cy="27" r="3.4" fill="#d8394a"/>
    ${eyes(57, 9)}<g fill="none" stroke="#c9962b" stroke-width="2.2"><circle cx="41" cy="57" r="7.5"/><circle cx="59" cy="57" r="7.5"/><path d="M48.500 57h3"/></g>${cheeks(66, 14)}${smile(68, 7, '#a02b36')}`,
  reindeer: () => `<g fill="none" stroke="#6b4226" stroke-width="5" stroke-linecap="round"><path d="M37 33Q28 22 29 8M31 21L18 14M63 33Q72 22 71 8M69 21l13-7"/></g>
    <path d="M30 44L10 38q4 16 21 16zM70 44l20-6q-4 16-21 16z" fill="#8a5a35"/><path d="M50 28c18 0 23 13 21 27-2 20-10 33-21 33S31 75 29 55c-2-14 3-27 21-27z" fill="#a8703f"/><ellipse cx="50" cy="73" rx="16" ry="14" fill="#e3bd90"/>
    ${eyes(50, 10)}<circle cx="50" cy="66" r="8" fill="#e23b3b"/><circle cx="47" cy="63" r="2.300" fill="#fff" opacity=".8"/>${smile(78, 6)}`,
  snowman: () => `<path d="M17 102q3-28 33-28t33 28z" fill="#fff"/><circle cx="50" cy="52" r="27" fill="#fff"/><path d="M24 60q9 17 26 19-20 2-26-19z" fill="#d4e3ec"/>
    <rect x="22" y="27" width="56" height="7" rx="3.500" fill="#22303a"/><path d="M33 5h34l-2 23H35z" fill="#22303a"/><path d="M34.500 20h31l-.6 8H35z" fill="#d8394a"/>
    ${eyes(48, 10)}<path d="M49 53l24 6-24 4q-4-5 0-10z" fill="#f08a2c"/><g fill="#23191a"><circle cx="38" cy="65" r="1.900"/><circle cx="44" cy="69" r="1.900"/><circle cx="51" cy="70" r="1.900"/><circle cx="58" cy="68" r="1.900"/></g><path d="M26 74q24 14 48 0l3 8q-27 14-54 0z" fill="#23805a"/><path d="M62 83l10-3 4 18H65z" fill="#1b6848"/>`,
  gingerbread: () => `<path d="M16 102q2-22 34-22t34 22z" fill="#b8733a"/><circle cx="50" cy="48" r="31" fill="#c98545"/><path d="M27 34q6-4 9 1t9 0 10-1 9 1 9-1" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>
    <circle cx="39" cy="49" r="4.200" fill="#fff"/><circle cx="61" cy="49" r="4.200" fill="#fff"/>${eyes(49, 11)}${cheeks(57, 20)}${smile(60, 10, '#fff')}<path d="M50 82l-11-6v12zM50 82l11-6v12z" fill="#d8394a"/><circle cx="50" cy="82" r="3.500" fill="#a92435"/><circle cx="50" cy="95" r="3.500" fill="#2d9a6b"/>`,
  penguin: () => `<path d="M18 102q0-78 32-78t32 78z" fill="#22303a"/><path d="M50 45c-6-10-21-6-20 9 0 9 3 12 3 20 0 18 6 28 17 28s17-10 17-28c0-8 3-11 3-20 1-15-14-19-20-9z" fill="#fff"/>
    ${eyes(53, 9)}<path d="M42 60h16l-8 10z" fill="#f29a2e"/>${cheeks(63, 15)}<path d="M23 34q-1-9 7-11 20-9 40 0 8 2 7 11z" fill="#d8394a"/><path d="M30 27q20-24 40 0-20-7-40 0z" fill="#d8394a"/><path d="M22 32q28-9 56 0v7q-28-9-56 0z" fill="#fff"/><circle cx="50" cy="13" r="6" fill="#fff"/><path d="M21 80q29 10 58 0l1 8q-30 10-60 0z" fill="#23805a"/>`,
  bear: () => `<circle cx="27" cy="29" r="11" fill="#eef4f7"/><circle cx="73" cy="29" r="11" fill="#eef4f7"/><circle cx="27" cy="29" r="5.500" fill="#f0b9b7"/><circle cx="73" cy="29" r="5.500" fill="#f0b9b7"/><path d="M18 102q2-26 32-26t32 26z" fill="#eef4f7"/>
    <ellipse cx="50" cy="51" rx="31" ry="29" fill="#fff"/><ellipse cx="50" cy="62" rx="14" ry="11" fill="#dfe9ee"/>${eyes(47, 12)}<ellipse cx="50" cy="57" rx="5.500" ry="4" fill="#23191a"/>${smile(64, 5)}<path d="M20 74q30 16 60 0l2 9q-32 15-64 0z" fill="#d8394a"/><path d="M30 84l11 3-3 16H26z" fill="#b22a3a"/>`,
  pudding: () => `<circle cx="50" cy="57" r="34" fill="#6b3a24"/><g fill="#3a1c12"><circle cx="28" cy="70" r="3"/><circle cx="42" cy="84" r="2.600"/><circle cx="66" cy="81" r="3"/><circle cx="75" cy="66" r="2.600"/></g>
    <path d="M17 50q2-28 33-28t33 28q1 9-6 9-5 0-7-6-3 10-9 10t-8-9q-2 6-7 6-6 0-7-8-3 12-10 11-6-1-6-9-2 5-4 4-3-1-2-8z" fill="#fff6e4"/>
    <path d="M50 21Q36 3 27 14q7 12 23 7zM50 21Q64 3 73 14q-7 12-23 7z" fill="#23805a"/><circle cx="45" cy="19" r="5" fill="#d8394a"/><circle cx="55" cy="20" r="5" fill="#d8394a"/>${eyes(44, 10)}${smile(72, 8, '#fff6e4')}`,
  robin: () => `<path d="M43 100v-9M57 100v-9" stroke="#8a5a35" stroke-width="3"/><path d="M50 16c24 0 34 18 34 40S70 94 50 94 16 78 16 56s10-40 34-40z" fill="#8d6747"/><path d="M50 26c18 0 25 12 25 27S66 78 50 78 25 68 25 53s7-27 25-27z" fill="#e2543a"/><path d="M29 68q21 17 42 0-3 23-21 23T29 68z" fill="#fff3e2"/>
    <path d="M16 56q-9 14 4 24 8-9 4-24zM84 56q9 14-4 24-8-9-4-24z" fill="#6f4e34"/>${eyes(42, 11)}<path d="M43 47h14l-7 11z" fill="#f2b035"/><path d="M38 18Q50 0 64 8l-5 6 8 5q-14-5-29-1z" fill="#23805a"/>`,

  /* Padel cast */
  headband: t => person(t, '#c8401b', '', `<path d="M27 50Q22 22 50 22t23 28q-5-9-10-11H37q-5 2-10 11z" fill="${t.hair}"/><path d="M26.500 45q23.500-12 47 0l.5 7q-24-11-48 0z" fill="#fff"/><path d="M27 47.500q23-11 46 0" stroke="#c8401b" stroke-width="2" fill="none"/>`),
  visor: t => person(t, '#1b62d1', `<path d="M66 30q26 2 20 28-2 12 4 20-16 0-16-18z" fill="${t.hair}"/>`, `<path d="M27 54Q20 22 50 22t23 32q-2-10-8-14H35q-6 4-8 14z" fill="${t.hair}"/><path d="M27 40q23-10 46 0v6q-23-9-46 0z" fill="#fff"/><path d="M27 45q23-10 46 0 6 5 2 7-25-9-50 0-4-2 2-7z" fill="#1b62d1"/>`),
  curls: t => person(t, '#1c7a55', `<g fill="${t.hair}"><circle cx="28" cy="40" r="12"/><circle cx="72" cy="40" r="12"/><circle cx="38" cy="27" r="13"/><circle cx="62" cy="27" r="13"/><circle cx="50" cy="22" r="12"/><circle cx="24" cy="55" r="9"/><circle cx="76" cy="55" r="9"/></g>`, `<path d="M28 44q22-11 44 0l1 7q-23-11-46 0z" fill="#dcee4a"/>`),
  beard: t => person(t, '#7b3fa0', '', `<path d="M27 54q0 26 23 27 23-1 23-27-4 8-10 8-13-5-26 0-6 0-10-8z" fill="${t.hair}"/><path d="M44 68q6 5 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M26 45Q26 20 50 20t24 25z" fill="#14264f"/><path d="M25 43q25-9 50 0 9 4 4 8-29-10-58 0-5-4 4-8z" fill="#0c1a38"/><circle cx="50" cy="31" r="5" fill="#dcee4a"/>`, true),
  bun: t => person(t, '#d23a6c', `<circle cx="50" cy="18" r="11" fill="#e9edf0"/><circle cx="50" cy="48" r="26" fill="#e9edf0"/>`, `<path d="M27 52q3-24 23-24t23 24q-13-3-23-13-10 10-23 13z" fill="#e9edf0"/><rect x="41" y="24" width="18" height="5" rx="2.500" fill="#d23a6c"/><g fill="none" stroke="#14264f" stroke-width="2.300"><circle cx="41" cy="55" r="7.500"/><circle cx="59" cy="55" r="7.500"/></g>`),
  bull: () => `<path d="M30 34Q10 34 10 12q8 14 26 13zM70 34q20 0 20-22-8 14-26 13z" fill="#fff3dc"/><path d="M31 42L11 40q4 14 21 13zM69 42l20-2q-4 14-21 13z" fill="#43281d"/><path d="M50 22c18 0 24 13 21 30-2 20-9 34-21 34S31 72 29 52c-3-17 3-30 21-30z" fill="#5d3827"/><path d="M40 24q10-8 20 0l-4 10-6-4-6 4z" fill="#2c1912"/><ellipse cx="50" cy="73" rx="19" ry="14" fill="#d8a98a"/>${eyes(49, 11)}<circle cx="43" cy="70" r="2.500" fill="#43281d"/><circle cx="57" cy="70" r="2.500" fill="#43281d"/><path d="M44 76q0 10 6 10t6-10" fill="none" stroke="#e8b923" stroke-width="3.400" stroke-linecap="round"/>`,
  ball: () => `<circle cx="50" cy="52" r="34" fill="#d3e635"/><path d="M50 86a34 34 0 0 0 33-42Q76 72 50 86z" fill="#b4c81e"/><path d="M21 34q17 5 17-15M79 34q-17 5-17-15M24 74q26-16 52 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${eyes(46, 11)}${cheeks(54, 19)}${smile(54, 8)}`,
  bulldog: () => `<path d="M18 102q4-24 32-24t32 24z" fill="#fff"/><path d="M27 34L13 27q-1 18 12 23zM73 34l14-7q1 18-12 23z" fill="#a86c42"/><path d="M50 22c20 0 28 12 28 30 0 22-10 34-28 34S22 74 22 52c0-18 8-30 28-30z" fill="#fff8ef"/><path d="M50 26c18-6 29 8 27 24-1 9-14 12-20 5-4-6-7-16-7-29z" fill="#c98a5b"/><path d="M50 58q-20 0-23 16 3 11 14 11 7 0 9-7 2 7 9 7 11 0 14-11-3-16-23-16z" fill="#f3dfcb"/><path d="M41 80l2-6 3 6M54 80l3-6 2 6" fill="#fff" stroke="#d9bfa5"/>${eyes(48, 13)}<path d="M42 57q8-5 16 0-1 9-8 9t-8-9z" fill="#23191a"/><path d="M26 33q24-13 48 0l1 7q-25-12-50 0z" fill="#c8401b"/>`,
  flamingo: () => `<path d="M34 102q-6-26 12-34 16-7 11-20l14-6q10 24-10 36-12 8-6 24z" fill="#f48aa6"/><path d="M18 102q0-22 26-22 20 0 24 22z" fill="#ee6f92"/><circle cx="57" cy="36" r="20" fill="#f48aa6"/><path d="M40 30q-22 4-20 24 1 6 7 5 0-9 17-13z" fill="#fff3e2"/><path d="M20 47q-1 13 7 12 0-6 4-9z" fill="#23191a"/><circle cx="53" cy="33" r="5" fill="#fff"/><circle cx="52" cy="33" r="3" fill="#23191a"/><path d="M42 23q16-13 33 0l2 7q-18-13-37 0z" fill="#fff"/>`,
  racket: () => `<path d="M43 70h14l2 32H41z" fill="#14264f"/><path d="M41 82h18M41 90h18" stroke="#dcee4a" stroke-width="3"/><path d="M50 8c21 0 31 14 31 31 0 19-14 27-20 37H39C33 66 19 58 19 39 19 22 29 8 50 8z" fill="#c8401b"/><path d="M50 14c17 0 25 11 25 25 0 15-11 21-17 31H42C36 60 25 54 25 39c0-14 8-25 25-25z" fill="#ee6b35"/><g fill="#a83311"><circle cx="50" cy="21" r="2.500"/><circle cx="40" cy="24" r="2.500"/><circle cx="60" cy="24" r="2.500"/><circle cx="32" cy="31" r="2.500"/><circle cx="68" cy="31" r="2.500"/><circle cx="50" cy="29" r="2.500"/><circle cx="50" cy="62" r="2.500"/></g>${eyes(41, 10, '#fff')}${smile(48, 8, '#fff')}`,
  lemon: () => `<path d="M50 20q10-18 28-10-6 16-28 10z" fill="#1c7a55"/><path d="M50 18c22 0 32 16 32 34 0 14-8 24-20 30-4 2-6 7-12 7s-8-5-12-7c-12-6-20-16-20-30 0-18 10-34 32-34z" fill="#ffd52e"/><path d="M80 44q6 30-20 39 4-3 8-11 10-10 12-28z" fill="#eeb80f"/><path d="M24 44h52l-3 10q-9 7-18 0l-3-5h-4l-3 5q-9 7-18 0z" fill="#14264f"/>${smile(66, 9)}`,
  parrot: () => `<path d="M16 102q0-22 34-22t34 22z" fill="#1b62d1"/><path d="M50 18c22 0 30 16 30 34S68 88 50 88 20 70 20 52s8-34 30-34z" fill="#2ba35f"/><path d="M50 20Q38 14 40 2q8 4 10 10 4-8 13-8 0 12-13 16z" fill="#c8401b"/><ellipse cx="36" cy="47" rx="12" ry="14" fill="#fff"/><ellipse cx="64" cy="47" rx="12" ry="14" fill="#fff"/>${eyes(47, 12)}<path d="M39 54q11-10 22 0 0 12-8 20-3 3-6 0-8-8-8-20z" fill="#f4b223"/><path d="M42 63q8 4 16 0" stroke="#c98a0c" stroke-width="2" fill="none"/>`
};

function person(t, shirt, back, front, noMouth) {
  return `${back}<path d="M20 102q2-22 30-22t30 22z" fill="${shirt}"/><path d="M42 74h16v9q-8 7-16 0z" fill="${t.shade}"/><circle cx="27" cy="55" r="5" fill="${t.shade}"/><circle cx="73" cy="55" r="5" fill="${t.shade}"/><circle cx="50" cy="53" r="23" fill="${t.skin}"/>
  ${eyes(55, 9)}${cheeks(63, 14)}<path d="M48 60q2 2 4 0" fill="none" stroke="${t.shade}" stroke-width="2.400" stroke-linecap="round"/>${noMouth ? '' : smile(66, 7)}${front}`;
}

// Translates any stored avatar into the cast of the theme on screen.
function castAs(code, theme) {
  const [id, tone = '1'] = String(code || '').split('-');
  const at = Math.max(0, ...Object.values(THEMES).map(t => t.cast.findIndex(c => c.id === id)));
  return (THEMES[theme].cast[at].id) + '-' + (TONES[tone] ? tone : '1');
}
function avatar(code, back = 0) {
  const [id, tone] = castAs(code, currentTheme).split('-');
  return `<svg class="av" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${BACKS[back % BACKS.length]}"/>${DRAW[id](TONES[tone])}</svg>`;
}
