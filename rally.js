// The background match in the padel theme: four avatars playing one looping rally.
// Court units: x 190 to 1410 along the court (net at 800), d 0 (far side) to 1 (near side), h is height off the ground.
const RALLY = (() => {
  const LOOP = 9.2, HOME = [[550, .1], [385, .92], [1050, .1], [1225, .92]];
  // t, x, d, h, who hits it (or null for a bounce), and how high the ball arcs on its way here
  const N = [
    [0, 380, .8, 60, 1, 14], [.75, 1130, .72, 0, null, 125], [1.1, 1270, .75, 55, 3, 18], [1.85, 430, .3, 0, null, 125], [2.1, 186, .25, 62, null, 8],
    [2.55, 330, .25, 50, 0, 14], [3.3, 960, .3, 112, 2, 75], [3.75, 560, .7, 0, null, 6], [4.1, 400, .75, 60, 1, 14], [5.3, 1050, .62, 160, 3, 200],
    [5.65, 520, .35, 0, null, 0], [5.9, 186, .3, 125, null, 8], [6.5, 400, .3, 46, 0, 26], [7.2, 1180, .25, 0, null, 120], [7.4, 1414, .25, 62, null, 8],
    [7.85, 1270, .25, 52, 2, 14], [8.55, 330, .8, 0, null, 120], [8.77, 186, .8, 62, null, 8], [LOOP, 380, .8, 60, 1, 14]
  ];
  const mix = (a, b, p) => a + (b - a) * p, ease = p => p * p * (3 - 2 * p), clamp = p => Math.max(0, Math.min(1, p));
  const size = d => .86 + .2 * d, at = (x, d) => [800 + (x - 800) * (.985 + .11 * d), 772 + 104 * d];
  const dir = i => i < 2 ? 1 : -1;
  const plans = HOME.map(([hx, hd], i) => { // where each player stands over the loop: run to the ball, hit, drift home
    const k = [];
    N.slice(0, -1).filter(n => n[4] === i).forEach(([t, x, d, h]) => { for (const o of [-LOOP, 0, LOOP]) k.push([t + o, x - dir(i) * 62, d, h]); });
    k.sort((a, b) => a[0] - b[0]);
    return t => {
      const j = k.findIndex(q => q[0] > t), a = k[j - 1], b = k[j], back = Math.min(1.1, (b[0] - a[0]) * .45), go = Math.min(.95, (b[0] - a[0]) * .5);
      let x = hx, d = hd, run = 0;
      if (t < a[0] + back) { const p = (t - a[0]) / back; x = mix(a[1], hx, ease(p)); d = mix(a[2], hd, ease(p)); run = Math.sin(Math.PI * p) * Math.abs(a[1] - hx); }
      else if (t > b[0] - go) { const p = 1 - (b[0] - t) / go; x = mix(hx, b[1], ease(p)); d = mix(hd, b[2], ease(p)); run = Math.sin(Math.PI * p) * Math.abs(b[1] - hx); }
      const near = b[0] - t < t - a[0] ? b : a, s = t - near[0], jump = Math.max(0, near[3] - 118) * Math.max(0, 1 - (s / .3) ** 2);
      const hit = Math.atan2(near[3] - Math.max(0, near[3] - 118) - 66, 62), rest = -.25, keys = [[-.5, rest], [-.17, hit + 1.5], [0, hit], [.14, hit - .7], [.55, rest]];
      let arm = rest; for (let q = 0; q < 4; q++) if (s >= keys[q][0] && s < keys[q + 1][0]) arm = mix(keys[q][1], keys[q + 1][1], ease((s - keys[q][0]) / (keys[q + 1][0] - keys[q][0])));
      return { x, d, jump, arm, stride: clamp(run / 45) * Math.sin(t * 17) * 24 };
    };
  });
  const paddle = c => `<path d="M0 0L40 0" stroke-width="11" stroke-linecap="round" class="arm"/><path d="M38 0h16" stroke="#14264f" stroke-width="7"/><ellipse cx="69" rx="20" ry="17" fill="${c}"/><g fill="#fff" opacity=".85"><circle cx="63" cy="-6" r="2"/><circle cx="71" cy="-7" r="2"/><circle cx="78" cy="-2" r="2"/><circle cx="63" cy="5" r="2"/><circle cx="71" cy="6" r="2"/><circle cx="69" cy="-.500" r="2"/></g>`;
  const person = i => `<g class="p"><ellipse class="sh" rx="36" ry="8" fill="#08132b" opacity=".3"/><g class="b"><g class="l1"><path d="M0 0V34" stroke-width="12"/><path d="M-3 37h15" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g><g class="l2"><path d="M0 0V34" stroke-width="12"/><path d="M-3 37h15" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g><path d="M-25-50h50l3 20H4l-4-5-4 5h-24z" fill="#11141a"/><svg class="art" x="-50" y="-143" width="100" height="100" viewBox="0 0 100 100"></svg><g class="a">${paddle(i < 2 ? '#c8401b' : '#ffd52e')}</g></g></g>`;
  let el = null, parts, ball, shade, cast = '';
  return {
    mount(svg) {
      const net = `<path d="M764 716L842 822V888L764 768Z" fill="#fff" opacity=".16"/><path d="${Array.from({ length: 13 }, (_, i) => `M${764 + i * 6.5} ${716 + i * 8.8}V${768 + i * 10}`).join('')}${[1, 2, 3, 4].map(i => `M764 ${716 + i * 10.4}L842 ${822 + i * 13.2}`).join('')}" stroke="#0d1117" stroke-width="1.500" opacity=".8"/><path d="M764 772V712M842 822V894" stroke="#0d1117" stroke-width="6"/><path d="M764 714L842 822" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`;
      svg.innerHTML = person(0) + person(2) + net + person(1) + person(3) + '<ellipse class="bs" rx="9" ry="3.500" fill="#08132b" opacity=".4"/><g class="ball"><circle r="10" fill="#d3e635" stroke="#14264f" stroke-width="2"/><path d="M-8-4Q0 0-5 8M8-4Q0-1 5 8" fill="none" stroke="#fff" stroke-width="2"/></g>';
      const g = svg.querySelectorAll('.p'); parts = [g[0], g[2], g[1], g[3]].map(p => ({ g: p, b: p.querySelector('.b'), sh: p.querySelector('.sh'), a: p.querySelector('.a'), l1: p.querySelector('.l1'), l2: p.querySelector('.l2'), art: p.querySelector('.art') }));
      ball = svg.querySelector('.ball'); shade = svg.querySelector('.bs'); el = svg; cast = '';
    },
    unmount(svg) { svg.innerHTML = ''; el = null; },
    // avatars: codes to take turns on court, four at a time, changing each time the rally loops
    draw(time, avatars) {
      if (!el) return;
      const t = time % LOOP, turn = Math.floor(time / LOOP) * 4, four = [0, 1, 2, 3].map(i => castAs(avatars[(turn + i) % avatars.length], 'padel'));
      if (cast !== four.join()) {
        cast = four.join();
        four.forEach((c, i) => { const [id, tone] = c.split('-'), human = THEMES.padel.cast.find(x => x.id === id).tones, skin = human ? TONES[tone].skin : '#5b6a86'; parts[i].art.innerHTML = DRAW[id](TONES[tone]); parts[i].g.setAttribute('stroke', skin); parts[i].art.setAttribute('stroke', 'none'); });
      }
      parts.forEach((p, i) => {
        const s = plans[i](t), [x, y] = at(s.x, s.d), k = size(s.d), f = dir(i);
        p.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`);
        p.b.setAttribute('transform', `translate(0 ${(-s.jump - Math.abs(s.stride) * .18).toFixed(1)})`);
        p.sh.setAttribute('opacity', (.3 - s.jump * .003).toFixed(2));
        p.a.setAttribute('transform', `translate(${f * 14} -62) scale(${f} 1) rotate(${(-s.arm * 57.3).toFixed(1)})`);
        p.l1.setAttribute('transform', `translate(-11 -40) scale(${f} 1) rotate(${s.stride.toFixed(1)})`); p.l2.setAttribute('transform', `translate(11 -40) scale(${f} 1) rotate(${(-s.stride).toFixed(1)})`);
      });
      const j = N.findIndex(n => n[0] > t), a = N[j - 1], b = N[j], p = (t - a[0]) / (b[0] - a[0]), d = mix(a[2], b[2], p), [x, y] = at(mix(a[1], b[1], p), d), h = (mix(a[3], b[3], p) + b[5] * 4 * p * (1 - p)) * size(d);
      ball.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - h - 9).toFixed(1)}) rotate(${(time * 400 % 360).toFixed(0)})`); shade.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }
  };
})();
