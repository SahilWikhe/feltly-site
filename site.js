/* One shape, never cut. #shape is a single element for the whole page. Every scene has a .slot that says where
   the shape goes, how big, how round and what color. The shape springs there while its content swaps in a blur.
   With Reduce Motion on, each slot simply shows its own content and nothing below "The shape" runs. */
const $ = (selector, from = document) => from.querySelector(selector), $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
const clamp = (x, low = 0, high = 1) => Math.min(Math.max(x, low), high), mix = (a, b, t) => a + (b - a) * t;
const count = (n) => n.toLocaleString('en-US');

// ---- Art from the app ----
const suit = {
  spade: 'M12 2C9 6.5 3 9.5 3 14a4.5 4.5 0 0 0 7.8 3.1C10.6 19.4 9.8 21 8 22h8c-1.8-1-2.6-2.6-2.8-4.9A4.5 4.5 0 0 0 21 14c0-4.5-6-7.5-9-12z',
  heart: 'M12 21C5 15 2 11.5 2 7.8A5.3 5.3 0 0 1 12 5.6 5.3 5.3 0 0 1 22 7.8C22 11.5 19 15 12 21z',
  club: 'M12 2a4.6 4.6 0 0 0-3.9 7A4.7 4.7 0 1 0 10.9 16.6c-.2 2.6-1 4.4-2.7 5.4h7.6c-1.7-1-2.5-2.8-2.7-5.4A4.7 4.7 0 1 0 15.9 9 4.6 4.6 0 0 0 12 2z',
  crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z',
};
const symbol = (name, extra = '') => `<svg viewBox="0 0 24 24" ${extra}><path d="${suit[name]}"/></svg>`;
const light = '#faf7f0';
// Edge marks as in ChipArt.swift: how many groups, then [angle, half width, color] in radians.
const chips = {
  5: { fill: '#cc3836', ink: '#a3231f', symbol: 'heart', ring: 6, marks: [[0, .17, light], [0, .055, '#27375c']] },
  25: { fill: '#218059', ink: '#0f5638', symbol: 'club', ring: 8, marks: [[0, .12, light], [Math.PI / 8, .035, '#f0c35c']] },
  100: { fill: '#292b2e', ink: '#1b1c1e', symbol: 'spade', ring: 4, marks: [[0, .24, light], [0, .13, '#c23b36'], [Math.PI / 4, .07, light]] },
  500: { fill: '#6e479e', ink: '#51307a', symbol: 'crown', ring: 5, marks: [[-.17, .06, '#f0b6c8'], [0, .075, light], [.17, .06, '#f0b6c8']] },
};
function chipArt(value, label = true) {
  const chip = chips[value], at = (angle, r) => `${(50 + r * Math.cos(angle)).toFixed(2)} ${(50 + r * Math.sin(angle)).toFixed(2)}`;
  let marks = '';
  for (let i = 0; i < chip.ring; i++) for (const [turn, half, color] of chip.marks) {
    const a = i * 2 * Math.PI / chip.ring + turn;
    marks += `<path fill="${color}" d="M${at(a - half, 39)}L${at(a - half, 49.8)}A50 50 0 0 1 ${at(a + half, 49.8)}L${at(a + half, 39)}A39 39 0 0 0 ${at(a - half, 39)}"/>`;
  }
  const place = label ? 'translate(45.75 61.5) scale(.354)' : 'translate(33.5 33.5) scale(1.375)';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${chip.fill}"/>${marks}
<circle cx="50" cy="50" r="38.8" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".7"/>
<circle cx="50" cy="50" r="35" fill="none" stroke="${light}" stroke-opacity=".6" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="0 6.872"/>
<circle cx="50" cy="50" r="31.2" fill="#c9a052"/><circle cx="50" cy="50" r="29.5" fill="#f7f0df"/>
<circle cx="50" cy="50" r="27.6" fill="none" stroke="${chip.ink}" stroke-opacity=".42" stroke-width="3.7" stroke-dasharray=".7 2.19"/>
<circle cx="50" cy="50" r="25.7" fill="none" stroke="${chip.ink}" stroke-opacity=".6" stroke-width=".6"/>
${label ? `<text x="50" y="55.5" text-anchor="middle" font-family="ui-serif, 'New York', Georgia, serif" font-weight="900" font-size="${value > 99 ? 22 : 27}" fill="${chip.ink}">${value}</text>` : ''}
<path fill="${chip.ink}" transform="${place}" d="${suit[chip.symbol]}"/><circle cx="50" cy="50" r="49.3" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.4"/></svg>`;
}
const hats = {
  beanie: '<circle cx="23" cy="3" r="3"/><path d="M12 13a11 10 0 0 1 22 0z"/>',
  cap: '<path d="M12 13a11 9 0 0 1 22 0h7v3H12z"/>',
  shades: '<path d="M12 11a11 9 0 0 1 22 0z"/><path d="M13 16h20v2h-1a4.5 4.5 0 0 1-8 0h-2a4.5 4.5 0 0 1-8 0h-1z"/>',
  fedora: '<path d="M15 11l2-8h12l2 8h8v3H7v-3z"/>',
};
const people = { You: [285, 'beanie'], Ava: [98, 'cap'], Leo: [215, 'fedora'], Mia: [5, 'shades'] };
const person = (name) => {
  const [hue, hat] = people[name];
  return `<svg viewBox="0 0 46 44" aria-hidden="true"><path d="M3 46a20 15 0 0 1 40 0z" fill="hsl(${hue} 32% 54%)"/><circle cx="23" cy="18" r="11" fill="hsl(${hue} 60% 90%)"/>
<g fill="hsl(${hue} 40% 25%)"><circle cx="19" cy="18" r="1.4"/><circle cx="27" cy="18" r="1.4"/></g><g fill="hsl(${hue} 36% 34%)">${hats[hat]}</g></svg>`;
};
function pile(amount) {
  let left = amount;
  return [500, 100, 25, 5].map((value) => {
    const n = Math.min(Math.floor(left / value), 8);
    left %= value;
    return n ? `<span>${Array.from({ length: n }, (_, i) => chipArt(value).replace('<svg', `<svg style="translate:0 ${-i * 13}%"`)).join('')}</span>` : '';
  }).join('');
}

// ---- What the shape shows ----
const view = Object.fromEntries(['chip', 'card', 'code', 'felt', 'turn', 'won', 'prize', 'icon'].map((name) => {
  const element = $(`.${name} > .view`);
  element.classList.add(`${name}-view`);
  return [name, element];
}));
$('.spin').innerHTML = chipArt(100, false);
const corner = `<div class="corner">A${symbol('spade')}</div>`;
view.card.innerHTML = `<div class="line"></div>${corner}${corner}${symbol('spade', 'class="pip"')}`;
view.code.innerHTML = `<small>Table code</small><div class="letters">${[...'QERND'].map((letter) => `<span>${letter}</span>`).join('')}</div>
<div class="friends">${Object.keys(people).map((name) => `<div class="friend">${person(name)}<b>${name}</b></div>`).join('')}</div>`;
view.felt.innerHTML = '<div class="pile"></div><div class="pot"></div><div class="street"></div><div class="print">Feltly</div>';
$('.around').innerHTML = `<div class="stitch"></div>${[['Ava', 1, 50], ['Leo', 50, 3], ['Mia', 99, 50], ['You', 50, 98]]
  .map(([name, x, y]) => `<div class="seat" style="--x:${x}%;--y:${y}%">${person(name)}<b>${name}<i></i></b></div>`).join('')}`;
view.icon.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="51.5" r="33" fill="#0003"/><circle cx="50" cy="50" r="33" fill="#ecebe3"/>
<circle cx="50" cy="50" r="29.2" fill="none" stroke="#4d5c70" stroke-width="7.6" stroke-dasharray="7.6 15.33" stroke-dashoffset="3.8"/>
<circle cx="50" cy="50" r="21.5" fill="none" stroke="#4d5c70" stroke-opacity=".5" stroke-width="1"/><path transform="translate(35.6 35.6) scale(1.2)" fill="#23262a" d="${suit.spade}"/></svg>`;

// One real hand: 5/10 blinds, 1,000 each. Every row adds up to 4,000.
const names = ['Ava', 'Leo', 'Mia', 'You'];
const hand = [
  ['Before the flop', 15, [995, 990, 1000, 1000], 'Mia'],
  ['Before the flop', 25, [995, 990, 990, 1000], 'You'],
  ['Before the flop', 35, [995, 990, 990, 990], 'Ava'],
  ['Deal the flop', 40, [990, 990, 990, 990]],
  ['The flop', 40, [990, 990, 990, 990], 'Ava'],
  ['The flop', 140, [890, 990, 990, 990], 'Leo'],
  ['The flop', 140, [890, 990, 990, 990], 'Mia', 'Leo'],
  ['The flop', 240, [890, 990, 890, 990], 'You', 'Leo'],
];
let step = -1;
function showHand(next) {
  if (next === step) return;
  step = next;
  const [street, pot, stacks, turn, folded] = hand[step];
  $('.street', view.felt).textContent = street;
  $('.pot', view.felt).textContent = count(pot);
  $('.pile', view.felt).innerHTML = pile(pot);
  $$('.seat').forEach((seat) => {
    const name = seat.querySelector('b').firstChild.data;
    seat.querySelector('i').textContent = count(stacks[names.indexOf(name)]);
    seat.classList.toggle('on', name === turn);
    seat.classList.toggle('out', name === folded);
  });
}
showHand(hand.length - 1);

// Your turn on that flop: 100 to call, 990 behind. What you bet here is the pot in the next scenes.
let raiseTo = null, folded = false, tapped = [], winner = null;
const potNow = () => folded ? 240 : raiseTo >= 200 ? 240 + raiseTo + raiseTo - 100 : 340;
const inHand = () => folded ? ['Ava', 'Mia'] : raiseTo >= 200 ? ['You', 'Mia'] : ['You', 'Ava', 'Mia'];
view.turn.innerHTML = `<div class="you"><div>You<small>Your turn, 100 to call</small></div><div class="heap" aria-hidden="true"></div><strong>990</strong></div>
<div class="row chips">${[5, 25, 100, 500].map((value) => `<button data-add="${value}" aria-label="Add ${value}">${chipArt(value)}</button>`).join('')}</div>
<div class="row"><button data-to="200">Min</button><button data-to="270">½ pot</button><button data-to="440">Pot</button><button data-to="990">All in</button></div>
<div class="row big"><button data-back>Fold</button><button class="main" aria-live="polite"></button></div>`;
view.won.innerHTML = '<div class="ask"><span>Who won?</span><span></span></div><div class="row"></div><div class="row big"><button class="main"></button></div>';
const main = $('.main', view.turn), back = $('[data-back]'), heap = $('.heap');
function showBet() {
  main.textContent = raiseTo === null ? 'Call 100' : raiseTo < 200 ? `${raiseTo}, min is 200` : raiseTo === 990 ? 'All in, 990' : `Raise to ${raiseTo}`;
  main.disabled = raiseTo !== null && raiseTo < 200;
  back.textContent = raiseTo === null ? 'Fold' : 'Clear';
  $('strong', view.turn).textContent = 990 - (raiseTo ?? 0);
  heap.innerHTML = tapped.slice(-9).map((value, i) => chipArt(value, false).replace('<svg', `<svg style="translate:${[0, 2, -1][i % 3]}px ${-i * 4}px"`)).join('');
  if (winner && !inHand().includes(winner)) winner = null;
  showWinner();
}
function showWinner() {
  $('.ask span:last-child').textContent = count(potNow());
  $('.row', view.won).innerHTML = inHand().map((name) => `<button aria-pressed="${name === winner}">${name}</button>`).join('');
  const confirm = $('.main', view.won);
  confirm.disabled = !winner;
  confirm.textContent = winner ? `${winner} ${winner === 'You' ? 'win' : 'wins'} ${count(potNow())}` : 'Tap the winner';
  view.prize.textContent = `+${count(potNow())}`;
}
view.turn.onclick = ({ target }) => {
  const button = target.closest('button');
  if (!button) return;
  if (button.dataset.add) {
    const value = +button.dataset.add;
    if (raiseTo === 990) return;
    raiseTo = Math.min((raiseTo ?? 100) + value, 990); folded = false;
    toss(button, value);
  } else if (button.dataset.to) {
    raiseTo = +button.dataset.to; folded = false; tapped = [];
    for (let left = raiseTo; left > 0;) { const value = [500, 100, 25, 5].find((v) => v <= left); tapped.push(value); left -= value; }
  } else if (button === back) {
    const wasClear = raiseTo !== null;
    raiseTo = null; tapped = []; folded = !wasClear;
    if (folded) goNext();
  } else { if (raiseTo === null) folded = false; goNext(); }
  showBet();
};
view.won.onclick = ({ target }) => {
  if (target.matches('.main')) return goNext();
  if (target.matches('button')) {
    const { textContent: name } = target;
    winner = winner === name ? null : name; picked = true;
    showWinner();
    $$('.row button', view.won).find((button) => button.textContent === name)?.focus({ preventScroll: true });
  }
};
function toss(button, value) {
  tapped.push(value);
  if (!live) return;
  const a = $('svg', button).getBoundingClientRect(), b = heap.getBoundingClientRect(), chip = document.createElement('div');
  chip.className = 'fly';
  chip.innerHTML = chipArt(value);
  chip.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.width}px`;
  document.body.append(chip);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.bottom - 20 - a.top - a.width / 2 - Math.min(tapped.length, 9) * 4;
  chip.animate([{ transform: 'none' }, { transform: `translate(${x * .6}px, ${y - 46}px) rotate(200deg) scale(.8)`, offset: .55 }, { transform: `translate(${x}px, ${y}px) rotate(360deg) scale(${34 / a.width})` }],
    { duration: 420, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => chip.remove();
}
let live = false, picked = false, goNext = () => {};
showBet();

// ---- The shape ----
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  live = true;
  const story = $('.story'), scenes = $$('.scene'), slots = $$('.slot'), questions = $('.questions'), end = $('footer');
  const lengths = scenes.map((scene) => +scene.dataset.length), total = lengths.reduce((a, b) => a + b);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  const glows = ['#3a2c1f', '#40352a', '#0f3b2b', '#1d2b25', '#3d2218', '#14503c', '#22302a', '#4b3712', '#10271f', '#134a36'];
  const hosts = [...scenes, questions, end]; // the element that is "on" while its slot has the shape

  const layer = document.createElement('div');
  layer.id = 'layer';
  layer.innerHTML = `<div id="shape"><div class="floor"></div><div class="rear">${chipArt(100, false)}</div>${'<div class="edge"></div>'.repeat(9)}<div class="body"></div><div class="shine"></div></div>`;
  document.body.append(layer);
  const shape = $('#shape'), body = $('.body', shape), edges = $$('.edge', shape), rear = $('.rear', shape), shine = $('.shine', shape), glow = $('.glow'), paper = $('.paper');
  const content = slots.map((slot) => $$(':scope > .view, :scope > .around', slot));
  content.flat().forEach((element) => (element.classList.contains('around') ? shape : body).append(element));
  document.documentElement.classList.add('live');
  story.style.height = `${(total + 1) * 100}svh`;

  // Colors move through OKLab, so green to cream never passes through mud.
  const lab = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const full = (hex) => hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex;
  let looks = [], tall = 1, wide = 1;
  function measure() {
    tall = $('.stage').offsetHeight; wide = document.documentElement.clientWidth;
    looks = slots.map((slot, i) => {
      const css = getComputedStyle(slot), read = (name) => css.getPropertyValue(name).trim(), resolve = (value) => full(value.startsWith('var') ? '#1a1e1b' : value);
      const w = slot.offsetWidth, h = slot.offsetHeight, rim = +read('--rim'), z = +read('--z');
      for (const element of content[i]) {
        const cut = element.classList.contains('around') ? 0 : rim * 2;
        element.style.zoom = z; element.style.width = `${(w - cut) / z}px`; element.style.height = `${(h - cut) / z}px`;
        element.style.margin = `${(cut - h) / 2 / z}px 0 0 ${(cut - w) / 2 / z}px`;
      }
      return { radius: parseFloat(css.borderTopLeftRadius), rim, thick: +read('--thick'), fill: lab(resolve(read('--fill'))), rimColor: lab(resolve(read('--rim-color'))) };
    });
  }
  // Where the shape belongs right now if scene i had it. Slots scroll with the page, so this is read live.
  function goal(i) {
    const box = slots[i].getBoundingClientRect(), look = looks[i];
    return [box.left + box.width / 2, box.top + box.height / 2, box.width, box.height, Math.min(look.radius, box.width / 2, box.height / 2),
      look.rim, look.thick, ...look.fill, ...look.rimColor, i === 0 ? 1 : 0];
  }
  // Each property has its own spring. Width runs ahead of height, which makes the shape feel soft.
  const springs = [[150, 21], [150, 21], [230, 22], [165, 19], [190, 25], [190, 26], [190, 26], ...Array(6).fill([210, 29]), [170, 26]];
  let offset = springs.map(() => 0), speed = springs.map(() => 0);
  let on = -1, at = 0, scroll = scrollY, scrollSpeed = 0, last = 0, awake = 0, running = false;
  let spin = 0, spinSpeed = 0, spinGoal = 0, held = null, pointer = [0, 0], lean = [0, 0], before = null;

  function where() {
    if (end.getBoundingClientRect().top < tall * .5) return [9, 0];
    if (questions.getBoundingClientRect().top < tall * .72) return [8, 0];
    const units = clamp(-story.getBoundingClientRect().top / tall, 0, total);
    const i = starts.findLastIndex((start) => units >= start);
    return [i, clamp((units - starts[i]) / lengths[i])];
  }
  function target(i, p) {
    const here = goal(i);
    // Near the end of a scene the shape already leans toward the next one, so it answers every bit of scroll.
    const [other, much] = p > .7 && i < 7 ? [i + 1, (p - .7) / .3] : p < .16 && i > 0 && i < 8 ? [i - 1, 1 - p / .16] : [i, 0];
    if (!much) return here;
    const t = much * much * .13;
    return goal(other).map((value, k) => mix(here[k], value, k < 5 ? t : 0));
  }
  function change(i, instant) {
    const from = on;
    on = i;
    hosts.forEach((host, k) => { host.classList.toggle('on', k === i); host.style.setProperty('--way', k > i ? 1 : -1); });
    content.forEach((list, k) => list.forEach((element) => { element.classList.toggle('on', k === i); element.inert = k !== i; }));
    glow.style.setProperty('--glow', glows[i]);
    if (i === 7 && !instant) tally();
    if (from === 0) spinGoal = Math.round(spin / 360) * 360;
  }
  function tally() {
    const amount = potNow(), begin = performance.now();
    (function tick(now) {
      const t = clamp((now - begin) / 900), eased = 1 - (1 - t) ** 4;
      view.prize.textContent = `+${count(Math.round(amount * eased / 5) * 5)}`;
      if (t < 1 && on === 7) requestAnimationFrame(tick); else view.prize.textContent = `+${count(amount)}`;
    })(begin);
  }
  function scrub(i, p) {
    if (i === 3) $$('.friend').forEach((friend, k) => friend.classList.toggle('in', p > .08 + k * .15));
    if (i === 4) showHand(Math.min(Math.floor(clamp((p - .08) / .8) * hand.length), hand.length - 1));
    if (i === 6 && !picked) { const pick = p > .45 ? inHand()[0] : null; if (pick !== winner) { winner = pick; showWinner(); } }
  }

  function frame(now) {
    const dt = clamp((now - last) / 1000, .001, .05);
    last = now;
    const [i, p] = where(), current = before ?? target(i, p);
    const next = target(i, p);
    if (i !== on) {
      change(i, on < 0);
      if (before) offset = next.map((value, k) => before[k] - value); // keep the exact place and speed, only the goal is new
    }
    at = p;
    scrub(i, p);
    for (let n = Math.ceil(dt * 240), h = dt / n; n > 0; n--) springs.forEach(([stiff, damp], k) => {
      speed[k] += (-stiff * offset[k] - damp * speed[k]) * h;
      offset[k] += speed[k] * h;
    });
    const now_ = next.map((value, k) => value + offset[k]);
    before = now_;
    const [x, y, w0, h0, r, rim, thick, ...rest] = now_, fill = rest.slice(0, 3), rimColor = rest.slice(3, 6), chipness = clamp(rest[6]);

    // Scroll speed stretches the shape a little and rolls the chip.
    const moved = scrollY - scroll;
    scroll = scrollY;
    scrollSpeed = mix(scrollSpeed, moved / dt, 1 - Math.exp(-dt * 12));
    const stretch = i === 8 ? 0 : clamp(Math.abs(scrollSpeed) / 5200, 0, .07);
    const w = Math.max(w0 * (1 - stretch * .6), 8), h = Math.max(h0 * (1 + stretch), 8);

    if (held === null) { spinSpeed += ((spinGoal - spin) * 42 - spinSpeed * 7.5) * dt; spin += spinSpeed * dt; }
    lean = lean.map((value, k) => mix(value, pointer[k], 1 - Math.exp(-dt * 6)));
    const calm = i === 8 ? 0 : 1, side = wide < 832 ? 0 : [-15, -9, 5, -4, 0, -4, 4, 0, 0, 0][i], sway = i === 0 ? Math.sin(now / 1500) : 0;
    tilt[0] = mix(tilt[0], calm * ((i === 0 ? 11 : i === 4 ? 16 : 4) + sway * 3 - lean[1] * 9 - clamp(speed[1] / 160, -16, 16)), 1 - Math.exp(-dt * 9));
    tilt[1] = mix(tilt[1], calm * ((i === 0 ? -17 : side) + Math.cos(now / 1900) * (i === 0 ? 5 : 0) + lean[0] * 11 + clamp(speed[0] / 110, -26, 26)), 1 - Math.exp(-dt * 9));
    tilt[2] = mix(tilt[2], i === 0 ? p * 150 : i === 1 ? mix(-9, 7, p) : 0, 1 - Math.exp(-dt * 8));

    shape.style.width = `${w}px`; shape.style.height = `${h}px`;
    shape.style.borderRadius = `${Math.min(r, w / 2, h / 2)}px`;
    shape.style.transform = `translate3d(${x - w / 2}px, ${y - h / 2}px, 0) rotateX(${tilt[0]}deg) rotateY(${tilt[1] + spin}deg) rotateZ(${tilt[2]}deg)`;
    shape.style.setProperty('--side', `oklab(${(rim > 8 ? rimColor[0] : fill[0]) * .72} ${(rim > 8 ? rimColor : fill)[1]} ${(rim > 8 ? rimColor : fill)[2]})`);
    shape.style.setProperty('--chip', chipness);
    const deep = Math.max(thick, 0);
    edges.forEach((edge, k) => { edge.style.transform = `translateZ(${-deep * (1 - k / edges.length)}px)`; });
    rear.style.transform = `translateZ(${-deep - .5}px) rotateY(180deg)`;
    shine.style.transform = 'translateZ(.5px)';
    shine.style.opacity = i === 8 ? .25 : 1;
    body.style.background = `oklab(${fill.join(' ')})`;
    body.style.border = `${Math.max(rim, 0)}px solid oklab(${rimColor.join(' ')})`;
    glow.style.transform = `translate(${x}px, ${clamp(y, 0, tall) * .8}px)`;
    paper.style.transform = `translateY(${-(scrollY * .12) % 160}px)`;

    const busy = offset.some((value, k) => Math.abs(value) > (k < 7 ? .05 : .002)) || Math.abs(spinSpeed) > .5 || held !== null || Math.abs(scrollSpeed) > 4;
    if (busy) awake = now + 700;
    running = (now < awake || i === 0) && !document.hidden;
    if (running) requestAnimationFrame(frame);
  }
  const tilt = [0, 0, 0];
  const wake = () => { awake = performance.now() + 700; if (!running) { running = true; last = performance.now() - 16; requestAnimationFrame(frame); } };

  goNext = () => {
    const top = story.getBoundingClientRect().top + scrollY, i = on + 1;
    scrollTo({ top: i < 8 ? top + (starts[i] + lengths[i] * .3) * tall : questions.offsetTop - 60, behavior: 'smooth' });
  };
  $('.next').onclick = () => goNext();

  // Flick the chip, or tap it for a full turn.
  const chip = $('.spin');
  chip.onpointerdown = (event) => { held = { x: event.clientX, from: spin, last: event.clientX, time: event.timeStamp, far: 0 }; chip.setPointerCapture(event.pointerId); wake(); };
  chip.onpointermove = (event) => {
    if (!held) return;
    const next = held.from + (event.clientX - held.x) * .9;
    spinSpeed = clamp((next - spin) / Math.max((event.timeStamp - held.time) / 1000, .008), -2200, 2200);
    spin = next; held.time = event.timeStamp; held.far = Math.max(held.far, Math.abs(event.clientX - held.x));
  };
  const drop = () => { if (held) { if (held.far > 5) { spinGoal = Math.round((spin + spinSpeed * .25) / 360) * 360; skipClick = true; } held = null; wake(); } };
  let skipClick = false;
  chip.onpointerup = drop; chip.onpointercancel = drop;
  chip.onclick = () => { if (skipClick) { skipClick = false; return; } spinGoal += 720; wake(); };

  addEventListener('pointermove', (event) => { if (event.pointerType === 'mouse') { pointer = [event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1]; wake(); } }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(() => { measure(); wake(); }).observe(questions);
  addEventListener('resize', () => { measure(); before = null; offset.fill(0); speed.fill(0); wake(); });
  measure();
  wake();
} else {
  winner = 'You'; showWinner();
  $('.next').onclick = () => $('.code').scrollIntoView();
  goNext = () => {};
}
