// DEEPDECK — Relics of the Trench. A complete roguelike deckbuilder:
// chart a branching trench, fight card battles against creatures with telegraphed
// intents, draft cards and relics, and sink the Leviathan of the Ninth Bell.
// Signature mechanic: PRESSURE rises every turn — attacks hit harder as it climbs,
// but past the strain threshold the hull groans and takes damage each turn.
import { CARDS, STARTER_DECK, ENEMIES, RELICS, EVENTS, NODE_META } from './data.js';
import { icon, heroArt, creatureArt } from './art.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);

// ---------- seeded RNG (same seed = same trench, same shuffles) ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(1);
const ri = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------- sound: tiny WebAudio synth, no assets ----------
let audio = null, soundOn = true;
function beep(freq, dur = 0.12, type = 'sine', vol = 0.12) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* audio is decoration */ }
}
const sfx = {
  card: () => beep(520, .09, 'triangle'),
  hit: () => { beep(140, .16, 'sawtooth', .14); beep(90, .2, 'square', .08); },
  block: () => beep(300, .1, 'square', .07),
  heal: () => { beep(660, .14); setTimeout(() => beep(880, .18), 90); },
  gold: () => { beep(1180, .08, 'triangle'); setTimeout(() => beep(1560, .12, 'triangle'), 70); },
  hurt: () => beep(110, .22, 'sawtooth', .15),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .24, 'triangle', .13), i * 130)),
  bell: () => { beep(196, .9, 'sine', .2); beep(294, .7, 'sine', .1); },
};

// ---------- run state ----------
const ROWS = 12;
let S = null;       // whole run
let C = null;       // current combat
let selectedCard = -1;
let busy = false;

function newRun(seed) {
  rng = mulberry32(seed);
  S = {
    seed, hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], floor: -1, nodeId: null, map: buildMap(),
    kills: 0, cardsPlayed: 0, deepest: 0, startedAt: Date.now(),
  };
  C = null; selectedCard = -1; busy = false;
}

function buildMap() {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const count = r === ROWS - 1 ? 1 : 3;
    const row = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (r === ROWS - 1) type = 'boss';
      else if (r === 0) type = 'battle';
      else if (r === ROWS - 2) type = i === 1 ? 'elite' : 'rest'; // last choice: mend, or gamble on an elite
      else {
        const roll = rng();
        type = roll < .42 ? 'battle' : roll < .54 ? 'elite' : roll < .66 ? 'event'
             : roll < .78 ? 'shop' : roll < .89 ? 'rest' : 'treasure';
      }
      row.push({ id: `${r}-${i}`, row: r, col: i, type, done: false, next: [] });
    }
    rows.push(row);
  }
  for (let r = 0; r < ROWS - 1; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1].filter((n) => Math.abs(n.col - node.col) <= 1 || rows[r + 1].length === 1);
      node.next = targets.map((n) => n.id);
    }
    // guarantee every next-row node is reachable from somewhere
    for (const n of rows[r + 1]) {
      if (!rows[r].some((p) => p.next.includes(n.id))) {
        const nearest = rows[r].reduce((a, b) => Math.abs(b.col - n.col) < Math.abs(a.col - n.col) ? b : a);
        nearest.next.push(n.id);
      }
    }
  }
  return rows;
}
const nodeById = (id) => S.map.flat().find((n) => n.id === id);
const hasRelic = (id) => S.relics.includes(id);
function gainRelic(id) { if (!hasRelic(id)) S.relics.push(id); }
function randomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return pool.length ? pick(pool) : null;
}
function cardPool(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}
function draftChoices(n = 3, elite = false) {
  const out = new Set();
  while (out.size < n) {
    const roll = rng();
    const rarity = elite ? (roll < .45 ? 'rare' : 'uncommon')
                 : roll < .12 ? 'rare' : roll < .45 ? 'uncommon' : 'common';
    out.add(pick(cardPool(rarity)));
  }
  return [...out].map((id) => ({ id, up: false }));
}

// ---------- card helpers ----------
function cardDef(card) {
  const base = CARDS[card.id];
  return card.up && base.up ? { ...base, ...base.up } : base;
}
function cardText(card) {
  const d = cardDef(card);
  return d.text.replace(/\{(\w+)\}/g, (_, k) => `<b>${d[k] ?? ''}</b>`);
}
function cardHtml(card, extra = '') {
  const d = cardDef(card);
  const stars = { common:'●', uncommon:'◆', rare:'★', starter:'·' }[d.rarity];
  return `<div class="card ${d.type} ${extra}" data-card="${card.id}">
    <div class="cost">${d.cost}</div><div class="rarity">${stars}</div>
    <div class="cname">${d.name}${card.up ? '+' : ''}</div>
    <div class="cart">${icon(d.icon)}</div>
    <div class="ctype">${{ atk:'ATTACK', skl:'SKILL', pwr:'POWER' }[d.type]}</div>
    <div class="ctext">${cardText(card)}</div></div>`;
}

// ---------- ambient decoration ----------
function decorate() {
  $('#rays').innerHTML = [6, 24, 46, 68, 86].map((x, i) =>
    `<div class="ray" style="left:${x}%;animation-delay:${i * 1.3}s"></div>`).join('');
  $('#bubbles').innerHTML = Array.from({ length: 26 }, () => {
    const s = ri(4, 15);
    return `<div class="bubble" style="left:${ri(1, 98)}%;bottom:-20px;width:${s}px;height:${s}px;
      animation-duration:${ri(9, 20)}s;animation-delay:-${ri(0, 18)}s"></div>`;
  }).join('');
  $('#motes').innerHTML = Array.from({ length: 18 }, () =>
    `<div class="mote" style="left:${ri(2, 97)}%;top:${ri(12, 82)}%;animation-delay:-${ri(0, 6)}s"></div>`).join('');
  const tube = $('#pressureTube');
  for (let i = 1; i < 10; i++) {
    const t = document.createElement('div');
    t.className = 'tick'; t.style.bottom = `${i * 10}%`; tube.appendChild(t);
  }
}

// ---------- HUD / route rendering ----------
function renderHud() {
  $('#hudHp').textContent = `${Math.max(0, S.hp)}/${S.maxHp}`;
  $('#hudGold').textContent = S.gold;
  $('#hudFloor').textContent = S.floor < 0 ? 'SURFACE' : `${S.floor + 1} / ${ROWS}`;
  $('#hudDeck').textContent = S.deck.length;
  $('#relicBar').innerHTML = S.relics.map((id) =>
    `<div class="relic" title="${RELICS[id].name} — ${RELICS[id].text}">${icon(RELICS[id].icon)}</div>`).join('');
  renderRoute();
}
function renderRoute() {
  const path = [];
  for (let r = 0; r < ROWS; r++) {
    const done = S.map[r].find((n) => n.done);
    const current = S.map[r].find((n) => n.id === S.nodeId);
    path.push(current || done || S.map[r][1] || S.map[r][0]);
  }
  $('#routeNodes').innerHTML = path.map((n) => {
    const cls = n.id === S.nodeId ? 'now' : n.done ? 'done' : '';
    return `<div class="rnode ${cls} ${n.type === 'boss' ? 'boss' : ''}"
      title="Depth ${n.row + 1}: ${NODE_META[n.type].label}">${icon(NODE_META[n.type].icon)}</div>`;
  }).join('');
}
let toastTimer = null;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.style.display = 'block';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.style.display = 'none', 2600);
}
function log(msg) { $('#log').innerHTML = msg; $('#status').textContent = msg.replace(/<[^>]+>/g, ''); }
function banner(msg, ms = 1400) {
  const el = $('#banner'); el.textContent = msg; el.style.opacity = 1;
  setTimeout(() => el.style.opacity = 0, ms);
}

// ---------- combat ----------
function encounterFor(node) {
  if (node.type === 'boss') return ['leviathan'];
  if (node.type === 'elite') return [pick(['priest', 'warden'])];
  const early = ['angler', 'jelly', 'eel'];
  const mid = ['angler', 'jelly', 'crab', 'eel', 'squid'];
  const late = ['crab', 'diver', 'squid', 'eel', 'angler'];
  const pool = node.row < 3 ? early : node.row < 7 ? mid : late;
  const count = node.row >= 2 && rng() < .55 ? 2 : 1;
  return Array.from({ length: count }, () => pick(pool));
}

function startCombat(node) {
  const enemies = encounterFor(node).map((kind, i) => {
    const def = ENEMIES[kind];
    const hp = ri(def.hp[0], def.hp[1]) + (node.row > 6 && !def.boss && !def.elite ? 6 : 0);
    return {
      uid: i, kind, name: def.name, art: def.art, scale: def.scale,
      hp, maxHp: hp, block: 0, strength: 0, weak: hasRelic('inkwell') ? 1 : 0,
      vuln: 0, poison: 0, moveIdx: ri(0, def.moves.length - 1), intent: null,
      boss: !!def.boss, elite: !!def.elite,
    };
  });
  C = {
    node, enemies, turn: 0, energy: 3, maxEnergy: 3, pressure: 0,
    block: hasRelic('pearl') ? 8 : 0, strength: 0, weak: 0, vuln: 0,
    powers: [], draw: shuffle(S.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [], over: false,
  };
  enemies.forEach(chooseIntent);
  hideScreens();
  banner(node.type === 'boss' ? '🔔 THE NINTH BELL TOLLS' : node.type === 'elite' ? '☠ ELITE' : '⚔ AMBUSH IN THE DEEP');
  if (node.type === 'boss') sfx.bell();
  log(node.type === 'boss'
    ? 'The <b>Leviathan of the Ninth Bell</b> uncoils around the drowned cathedral. Sink it, lantern-keeper.'
    : `A <b>${enemies.map((e) => e.name).join('</b> and <b>')}</b> block${enemies.length > 1 ? '' : 's'} the trench. Watch the intent above ${enemies.length > 1 ? 'their heads' : 'its head'}.`);
  startPlayerTurn(true);
}

function chooseIntent(e) {
  const def = ENEMIES[e.kind];
  e.intent = def.moves[e.moveIdx % def.moves.length];
  e.moveIdx++;
}
function intentHtml(e) {
  const m = e.intent;
  if (m.kind === 'atk') {
    let dmg = m.dmg + e.strength;
    if (e.weak > 0) dmg = Math.floor(dmg * .75);
    return `<div class="intent">${icon('swords')} ${m.label} · ${dmg}${m.hits ? `×${m.hits}` : ''}</div>`;
  }
  if (m.kind === 'block') return `<div class="intent buff">${icon('shield')} ${m.label} · ${m.block}</div>`;
  if (m.kind === 'buff') return `<div class="intent buff">${icon('pump')} ${m.label} · +${m.str} Might</div>`;
  return `<div class="intent buff">${icon('sonar')} ${m.label}</div>`;
}
function statusHtml(u) {
  const bits = [];
  if (u.strength) bits.push(`<span class="status">💪 Might ${u.strength}</span>`);
  if (u.weak) bits.push(`<span class="status weak">Weak ${u.weak}</span>`);
  if (u.vuln) bits.push(`<span class="status">Vulnerable ${u.vuln}</span>`);
  if (u.poison) bits.push(`<span class="status poison">🦪 Barnacles ${u.poison}</span>`);
  return bits.join('');
}

function renderCombat() {
  if (!C) return;
  renderHud();
  const hero = $('#hero');
  hero.innerHTML = `<div class="art">${heroArt()}</div>
    ${C.block > 0 ? `<div class="blockBadge" title="Block">${C.block}</div>` : ''}
    <div class="nameplate">⚓ Lantern-Keeper</div>
    <div class="hpbar"><div class="hpfill" style="transform:scaleX(${Math.max(0, S.hp) / S.maxHp})"></div>
      <div class="hptext">${Math.max(0, S.hp)} / ${S.maxHp} hull</div></div>
    <div class="statusRow">${statusHtml(C)}</div>`;
  const alive = C.enemies.filter((e) => e.hp > 0);
  $('#enemies').innerHTML = alive.map((e, i) => {
    const right = alive.length === 1 ? 190 : 120 + i * 310;
    const w = Math.round(300 * e.scale);
    return `<div class="fighter enemy ${selectedCard >= 0 ? 'targetable' : ''}" data-uid="${e.uid}"
        style="right:${right}px;width:${w}px">
      ${intentHtml(e)}
      <div class="art" style="height:${Math.round(262 * e.scale)}px">${creatureArt(e.art)}</div>
      ${e.block > 0 ? `<div class="blockBadge">${e.block}</div>` : ''}
      <div class="nameplate">${e.boss ? '🔔 ' : e.elite ? '☠ ' : ''}${e.name}</div>
      <div class="hpbar"><div class="hpfill" style="transform:scaleX(${Math.max(0, e.hp) / e.maxHp})"></div>
        <div class="hptext">${Math.max(0, e.hp)} / ${e.maxHp}</div></div>
      <div class="statusRow">${statusHtml(e)}</div></div>`;
  }).join('');
  document.querySelectorAll('.enemy').forEach((el) => {
    el.addEventListener('click', () => {
      if (selectedCard >= 0 && !busy) playCard(selectedCard, Number(el.dataset.uid));
    });
  });
  // hand, fanned
  const n = C.hand.length;
  $('#hand').innerHTML = C.hand.map((card, i) => {
    const d = cardDef(card);
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    const playable = d.cost <= C.energy && !busy && !C.over;
    return cardHtml(card, playable ? '' : 'unplayable')
      .replace('class="card', `style="transform:rotate(${rot}deg) translateY(${lift}px)" data-i="${i}" class="card`)
      .replace('</div></div>', `<div class="ckey">${i + 1}</div></div></div>`);
  }).join('');
  document.querySelectorAll('#hand .card').forEach((el) => {
    el.addEventListener('click', () => clickCard(Number(el.dataset.i)));
  });
  $('#energyNum').textContent = `${C.energy}/${C.maxEnergy}`;
  $('#drawCount').textContent = C.draw.length;
  $('#discardCount').textContent = C.discard.length;
  $('#endTurn').disabled = busy || C.over;
  const pct = Math.min(100, C.pressure * 10);
  $('#pressureFill').style.height = pct + '%';
  $('#pressureNum').textContent = C.pressure;
  $('#pressureNum').style.color = C.pressure >= strainThreshold() ? '#ff8fab' : '';
}
const strainThreshold = () => hasRelic('pressureValve') ? 8 : 6;

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) return;
    if (!C.draw.length) {
      if (!C.discard.length) return;
      C.draw = shuffle(C.discard); C.discard = [];
      log('Discard pile reshuffled into the draw pile.');
    }
    C.hand.push(C.draw.pop());
  }
}

function startPlayerTurn(first = false) {
  C.turn++;
  if (!first) {
    C.pressure = Math.min(12, C.pressure + 1);
    C.block = 0;
  }
  C.energy = C.maxEnergy + (first && hasRelic('compass') ? 1 : 0);
  for (const p of C.powers) {
    if (p.powerBlock) C.block += p.powerBlock;
    if (p.powerDraw) drawCards(p.powerDraw);
  }
  let draw = 5 + (first && hasRelic('lanternOil') ? 1 : 0);
  if (hasRelic('bellShard') && C.pressure >= 4) draw += 1;
  drawCards(draw);
  busy = false; selectedCard = -1;
  renderCombat();
}

function floatText(anchorEl, text, cls = '') {
  if (!anchorEl) return;
  const r = anchorEl.getBoundingClientRect(), stage = $('#stage').getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'dmgFloat ' + cls; el.textContent = text;
  el.style.left = (r.left - stage.left + r.width / 2 - 20) + 'px';
  el.style.top = (r.top - stage.top + 40) + 'px';
  $('#stage').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
const enemyEl = (uid) => document.querySelector(`.enemy[data-uid="${uid}"]`);

function damageEnemy(e, raw) {
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  const el = enemyEl(e.uid);
  if (el) { el.classList.add('hit'); floatText(el, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '' : 'block'); }
  sfx.hit();
  if (e.hp <= 0) S.kills++;
  return dmg;
}
function damageHero(raw, ignoreBlock = false) {
  let dmg = raw;
  if (C.vuln > 0 && !ignoreBlock) dmg = Math.floor(dmg * 1.5);
  if (!ignoreBlock) {
    const blocked = Math.min(C.block, dmg);
    C.block -= blocked; dmg -= blocked;
  }
  S.hp -= dmg;
  const hero = $('#hero');
  hero.classList.add('hit');
  floatText(hero, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '' : 'block');
  if (dmg > 0) sfx.hurt(); else sfx.block();
  return dmg;
}

function clickCard(i) {
  if (busy || !C || C.over) return;
  const card = C.hand[i]; if (!card) return;
  const d = cardDef(card);
  if (d.cost > C.energy) { toast('Not enough Oxygen!'); return; }
  const alive = C.enemies.filter((e) => e.hp > 0);
  if (d.type === 'atk' && !d.aoe && alive.length > 1) {
    selectedCard = selectedCard === i ? -1 : i;
    if (selectedCard >= 0) log(`Choose a target for <b>${d.name}</b> — click a creature.`);
    renderCombat();
    return;
  }
  playCard(i, alive[0]?.uid);
}

function playCard(i, targetUid) {
  const card = C.hand[i]; if (!card) return;
  const d = cardDef(card);
  if (d.cost > C.energy) return;
  C.energy -= d.cost;
  C.hand.splice(i, 1);
  selectedCard = -1;
  S.cardsPlayed++;
  sfx.card();
  const alive = () => C.enemies.filter((e) => e.hp > 0);
  const target = C.enemies.find((e) => e.uid === targetUid && e.hp > 0) || alive()[0];
  const pressureBonus = Math.floor(C.pressure / 2) + (hasRelic('tooth') ? 1 : 0);

  if (d.dmg) {
    const hits = d.hits || 1;
    for (let h = 0; h < hits; h++) {
      const targets = d.aoe ? alive() : (target && target.hp > 0 ? [target] : []);
      for (const e of targets) {
        let dmg = d.dmg + C.strength + pressureBonus;
        if (d.perPressure) dmg += d.perPressure * C.pressure;
        if (C.weak > 0) dmg = Math.floor(dmg * .75);
        const wasAlive = e.hp > 0;
        damageEnemy(e, dmg);
        if (wasAlive && e.hp <= 0 && d.gold) {
          S.gold += d.gold; sfx.gold();
          log(`<b>${d.name}</b> finishes the ${e.name} — salvaged <b>${d.gold}</b>!`);
        }
      }
    }
  }
  const applyTo = d.aoe ? alive() : (target ? [target] : []);
  for (const e of applyTo) {
    if (d.weak) e.weak += d.weak;
    if (d.vuln) e.vuln += d.vuln;
    if (d.poison) e.poison += d.poison;
  }
  if (d.block) { C.block += d.block; floatText($('#hero'), `+${d.block} ⛨`, 'block'); sfx.block(); }
  if (d.heal) {
    S.hp = Math.min(S.maxHp, S.hp + d.heal);
    floatText($('#hero'), `+${d.heal} ♥`, 'heal'); sfx.heal();
  }
  if (d.energy) C.energy += d.energy;
  if (d.pressure) C.pressure = Math.min(12, C.pressure + d.pressure);
  if (d.vent) C.pressure = Math.max(0, C.pressure - d.vent);
  if (d.strength) C.strength += d.strength;
  if (d.type === 'pwr') C.powers.push(d);
  if (d.draw) drawCards(d.draw);
  (d.exhaust || d.type === 'pwr' ? C.exhaust : C.discard).push(card);
  renderCombat();
  checkCombatEnd();
}

function checkCombatEnd() {
  if (!C || C.over) return false;
  if (S.hp <= 0) { C.over = true; setTimeout(() => endRun(false), 700); return true; }
  if (C.enemies.every((e) => e.hp <= 0)) {
    C.over = true; busy = true; renderCombat();
    setTimeout(combatVictory, 750);
    return true;
  }
  return false;
}

function endTurn() {
  if (busy || !C || C.over) return;
  busy = true; selectedCard = -1;
  C.discard.push(...C.hand); C.hand = [];
  if (C.pressure >= strainThreshold()) {
    const strain = C.pressure - 3;
    log(`🌊 The hull groans at Pressure ${C.pressure} — <b>${strain}</b> strain damage! Vent, or finish fast.`);
    damageHero(strain, true);
    renderCombat();
    if (checkCombatEnd()) return;
  }
  renderCombat();
  setTimeout(enemyTurn, 550);
}

function enemyTurn() {
  const queue = C.enemies.filter((e) => e.hp > 0);
  let step = 0;
  const act = () => {
    if (checkCombatEnd()) return;
    if (step >= queue.length) {
      // statuses tick down, fresh intents, back to the player
      if (C.weak > 0) C.weak--;
      if (C.vuln > 0) C.vuln--;
      for (const e of C.enemies) {
        if (e.weak > 0) e.weak--;
        if (e.vuln > 0) e.vuln--;
        if (e.hp > 0) chooseIntent(e);
      }
      startPlayerTurn();
      log(`Turn ${C.turn} — Pressure rises to <b>${C.pressure}</b>. Attacks +${Math.floor(C.pressure / 2)} damage.`);
      renderCombat();
      return;
    }
    const e = queue[step++];
    if (e.hp <= 0) { act(); return; }
    e.block = 0;
    if (e.poison > 0) {
      e.hp -= e.poison;
      floatText(enemyEl(e.uid), `-${e.poison} 🦪`, 'heal');
      log(`Barnacles chew the <b>${e.name}</b> for ${e.poison}.`);
      e.poison--;
      renderCombat();
      if (e.hp <= 0) { S.kills++; if (!checkCombatEnd()) setTimeout(act, 480); return; }
    }
    const m = e.intent;
    if (m.kind === 'atk') {
      let dmg = m.dmg + e.strength;
      if (e.weak > 0) dmg = Math.floor(dmg * .75);
      let total = 0;
      for (let h = 0; h < (m.hits || 1); h++) total += damageHero(dmg);
      if (m.weak) C.weak += m.weak;
      if (m.vuln) C.vuln += m.vuln;
      log(`<b>${e.name}</b> uses ${m.label} — you take <b>${total}</b>.`);
    } else if (m.kind === 'block') {
      e.block += m.block;
      log(`<b>${e.name}</b> uses ${m.label} (+${m.block} Block).`);
    } else if (m.kind === 'buff') {
      e.strength += m.str;
      log(`<b>${e.name}</b> uses ${m.label} (+${m.str} Might — its hits get heavier).`);
    } else {
      if (m.weak) C.weak += m.weak;
      log(`<b>${e.name}</b> uses ${m.label} — your attacks weaken.`);
    }
    renderCombat();
    if (!checkCombatEnd()) setTimeout(act, 620);
  };
  act();
}

function combatVictory() {
  const node = C.node;
  if (hasRelic('barnacleHeart')) S.hp = Math.min(S.maxHp, S.hp + 4);
  if (node.type === 'boss') { endRun(true); return; }
  let gold = node.type === 'elite' ? ri(38, 55) : ri(14, 26);
  if (hasRelic('salvageHook')) gold = Math.round(gold * 1.3);
  S.gold += gold; sfx.gold(); sfx.win();
  const choices = draftChoices(3, node.type === 'elite');
  const relicId = node.type === 'elite' ? randomRelic() : null;
  if (relicId) gainRelic(relicId);
  showChoice(`
    <h2>🏆 THE TRENCH YIELDS</h2>
    <p class="sub">Salvaged <b style="color:var(--gold)">${gold} ⚙</b>${hasRelic('barnacleHeart') ? ' · Barnacle Heart mends 4 hull' : ''}
    ${relicId ? `<br>Elite spoils: <b style="color:#d9d2ff">${RELICS[relicId].name}</b> — ${RELICS[relicId].text}` : ''}
    <br>Draft one card into your deck (${S.deck.length} cards), or skip to keep it lean.</p>
    <div class="choiceRow">${choices.map((c, i) => `<div data-draft="${i}">${cardHtml(c)}</div>`).join('')}</div>
    <button class="ghostBtn" id="skipDraft">SKIP — KEEP DECK LEAN</button>`);
  document.querySelectorAll('[data-draft]').forEach((el) => {
    el.addEventListener('click', () => {
      const c = choices[Number(el.dataset.draft)];
      S.deck.push(c);
      toast(`Drafted ${CARDS[c.id].name}`);
      afterNode();
    });
  });
  $('#skipDraft').addEventListener('click', afterNode);
  renderHud();
}

// ---------- map / node flow ----------
function hideScreens() {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('on'));
}
function showChoice(html) {
  hideScreens();
  $('#choicePanel').innerHTML = html;
  $('#choiceScreen').classList.add('on');
  renderHud();
}
function availableNodes() {
  if (S.nodeId === null) return S.map[0];
  return nodeById(S.nodeId).next.map(nodeById);
}
function showMap() {
  hideScreens();
  renderHud();
  const avail = new Set(availableNodes().map((n) => n.id));
  const W = 880, H = 470;
  const pos = (n) => ({
    x: n.type === 'boss' ? W / 2 : 170 + n.col * 270 + ((n.row % 2) ? 20 : -20),
    y: H - 26 - n.row * ((H - 62) / (ROWS - 1)),
  });
  let lines = '';
  for (const row of S.map) for (const n of row) for (const nid of n.next) {
    const a = pos(n), b = pos(nodeById(nid));
    const lit = n.done || n.id === S.nodeId;
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${lit ? 'rgba(46,230,200,.75)' : 'rgba(120,200,240,.28)'}"
      stroke-width="${lit ? 3.4 : 2}" stroke-dasharray="${lit ? '' : '5 6'}"/>`;
  }
  $('#mapSvg').innerHTML = lines;
  $('#mapGrid').querySelectorAll('.mnode').forEach((el) => el.remove());
  for (const row of S.map) for (const n of row) {
    const p = pos(n);
    const el = document.createElement('div');
    el.className = `mnode ${n.done ? 'done' : ''} ${avail.has(n.id) ? 'avail' : ''} ${n.type === 'boss' ? 'boss' : ''}`;
    el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    el.title = `Depth ${n.row + 1}: ${NODE_META[n.type].label}`;
    el.innerHTML = `${icon(NODE_META[n.type].icon)}<span class="mlabel">${n.type === 'boss' ? 'THE BELL' : ''}</span>`;
    if (avail.has(n.id)) el.addEventListener('click', () => enterNode(n));
    $('#mapGrid').appendChild(el);
  }
  $('#mapSub').innerHTML = S.floor < 0
    ? 'The surface fades above you. Choose a glowing node to begin the descent.'
    : `Depth ${S.floor + 1} cleared · hull <b>${S.hp}/${S.maxHp}</b> · salvage <b style="color:var(--gold)">${S.gold} ⚙</b> · deck ${S.deck.length} cards. Choose the next glowing node.`;
  $('#mapScreen').classList.add('on');
}

function enterNode(node) {
  S.nodeId = node.id;
  S.floor = node.row;
  S.deepest = Math.max(S.deepest, node.row + 1);
  node.done = true;
  hideScreens(); renderHud();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') restNode();
  else if (node.type === 'shop') shopNode();
  else if (node.type === 'treasure') treasureNode();
  else eventNode();
}
function afterNode() {
  C = null; busy = false; selectedCard = -1;
  $('#enemies').innerHTML = ''; $('#hand').innerHTML = ''; log('');
  showMap();
}

function restNode() {
  if (hasRelic('divingBell')) S.hp = Math.min(S.maxHp, S.hp + 10);
  const heal = Math.round(S.maxHp * .3);
  showChoice(`
    <h2>✦ SHRINE OF THE DROWNED SAINT</h2>
    <p class="sub">Candle-fish circle a stone saint. The water here is kind.
    Hull <b>${S.hp}/${S.maxHp}</b>${hasRelic('divingBell') ? ' · Pocket Diving Bell mended 10' : ''}. Rest, or hone a card?</p>
    <div class="choiceRow">
      <div class="shopItem"><div style="height:84px">${icon('heart')}</div>
        <b style="font-size:18px">REST</b><p class="sub">Mend ${heal} hull</p>
        <button class="bigBtn" id="restHeal" style="font-size:16px;padding:11px 26px">REST</button></div>
      <div class="shopItem"><div style="height:84px">${icon('rivet')}</div>
        <b style="font-size:18px">HONE</b><p class="sub">Upgrade a card forever</p>
        <button class="bigBtn" id="restUpgrade" style="font-size:16px;padding:11px 26px">HONE A CARD</button></div>
    </div>`);
  $('#restHeal').addEventListener('click', () => {
    S.hp = Math.min(S.maxHp, S.hp + heal); sfx.heal();
    toast(`Mended ${heal} hull`); afterNode();
  });
  $('#restUpgrade').addEventListener('click', () => pickDeckCard('Choose a card to upgrade', (card) => {
    if (!card.up) { card.up = true; toast(`${CARDS[card.id].name} upgraded!`); }
    afterNode();
  }, (c) => !c.up));
}

function pickDeckCard(title, onPick, filter = () => true) {
  const cards = S.deck.map((c, i) => ({ c, i })).filter(({ c }) => filter(c));
  showChoice(`<h2>${title}</h2>
    <div class="deckGrid">${cards.map(({ c, i }) =>
      `<div data-pick="${i}" style="cursor:pointer">${cardHtml(c)}</div>`).join('') || '<p class="sub">No eligible cards.</p>'}</div>
    <button class="ghostBtn" id="pickCancel">CANCEL</button>`);
  document.querySelectorAll('[data-pick]').forEach((el) => {
    el.addEventListener('click', () => onPick(S.deck[Number(el.dataset.pick)]));
  });
  $('#pickCancel').addEventListener('click', afterNode);
}

function shopNode() {
  const stock = draftChoices(3).map((c) => ({
    card: c, price: { common: 45, uncommon: 75, rare: 130 }[CARDS[c.id].rarity] + ri(-6, 10), sold: false,
  }));
  const relicId = randomRelic();
  let relicPrice = 150, relicSold = false, removePrice = 75;
  const render = () => {
    showChoice(`
      <h2>⚖ THE SUNKEN SHOP</h2>
      <p class="sub">A hermit crab merchant polishes salvage behind a porthole counter.
      You carry <b style="color:var(--gold)">${S.gold} ⚙</b>.</p>
      <div class="choiceRow">
        ${stock.map((s, i) => `<div class="shopItem">${cardHtml(s.card)}
          <div class="price">${s.sold ? 'SOLD' : s.price + ' ⚙'}</div>
          <button class="ghostBtn" data-buy="${i}" ${s.sold || S.gold < s.price ? 'disabled style="opacity:.4"' : ''}>BUY</button></div>`).join('')}
        ${relicId ? `<div class="shopItem"><div style="height:92px;display:grid;place-items:center">
            <div style="width:76px;height:76px">${icon(RELICS[relicId].icon)}</div></div>
          <b>${RELICS[relicId].name}</b><p class="sub" style="font-size:13px">${RELICS[relicId].text}</p>
          <div class="price">${relicSold ? 'SOLD' : relicPrice + ' ⚙'}</div>
          <button class="ghostBtn" id="buyRelic" ${relicSold || S.gold < relicPrice ? 'disabled style="opacity:.4"' : ''}>BUY RELIC</button></div>` : ''}
      </div>
      <button class="ghostBtn" id="shopRemove" ${S.gold < removePrice ? 'disabled style="opacity:.4"' : ''}>
        ✂ REMOVE A CARD FROM DECK — ${removePrice} ⚙</button>
      <button class="bigBtn" id="shopLeave" style="font-size:17px;padding:12px 32px">LEAVE SHOP ▸</button>`);
    document.querySelectorAll('[data-buy]').forEach((el) => el.addEventListener('click', () => {
      const s = stock[Number(el.dataset.buy)];
      if (s.sold || S.gold < s.price) return;
      S.gold -= s.price; s.sold = true; S.deck.push(s.card); sfx.gold();
      toast(`Bought ${CARDS[s.card.id].name}`); render();
    }));
    const br = $('#buyRelic');
    if (br) br.addEventListener('click', () => {
      if (relicSold || S.gold < relicPrice) return;
      S.gold -= relicPrice; relicSold = true; gainRelic(relicId); sfx.gold();
      toast(`Relic: ${RELICS[relicId].name}`); render();
    });
    $('#shopRemove').addEventListener('click', () => {
      if (S.gold < removePrice) return;
      pickDeckCard('Choose a card to remove forever', (card) => {
        S.gold -= removePrice;
        S.deck.splice(S.deck.indexOf(card), 1);
        toast(`Removed ${CARDS[card.id].name}`);
        render();
      });
    });
    $('#shopLeave').addEventListener('click', afterNode);
  };
  render();
}

function treasureNode() {
  const relicId = randomRelic();
  const gold = ri(30, 60);
  showChoice(`
    <h2>◆ RELIC CACHE</h2>
    <p class="sub">A captain's strongbox, barnacled shut, drifts in a shaft of light.
    Inside: <b style="color:var(--gold)">${gold} ⚙ salvage</b>${relicId ? ` and the <b style="color:#d9d2ff">${RELICS[relicId].name}</b> — ${RELICS[relicId].text}` : ''}.</p>
    <div style="width:110px;height:110px;margin:14px auto 2px">${icon(relicId ? RELICS[relicId].icon : 'chest')}</div>
    <button class="bigBtn" id="takeCache">TAKE IT ALL</button>`);
  $('#takeCache').addEventListener('click', () => {
    S.gold += gold; if (relicId) gainRelic(relicId); sfx.gold();
    toast(relicId ? `Relic: ${RELICS[relicId].name}` : `+${gold} salvage`);
    afterNode();
  });
}

function eventNode() {
  const ev = pick(EVENTS);
  showChoice(`
    <h2>? ${ev.title.toUpperCase()}</h2>
    <div style="width:96px;height:96px;margin:8px auto 0">${icon(ev.icon)}</div>
    <p class="sub">${ev.body}</p>
    <div class="choiceRow">${ev.choices.map((c, i) => `
      <div class="shopItem"><b style="font-size:16.5px">${c.label}</b>
      <p class="sub" style="font-size:13.5px">${c.hint}</p>
      <button class="ghostBtn" data-ev="${i}">CHOOSE</button></div>`).join('')}</div>`);
  document.querySelectorAll('[data-ev]').forEach((el) => el.addEventListener('click', () => {
    const fx = ev.choices[Number(el.dataset.ev)].fx;
    applyEvent(fx);
  }));
}
function applyEvent(fx) {
  let msg = '';
  if (fx === 'relicHurt') {
    S.hp -= 6; const r = randomRelic(); if (r) gainRelic(r);
    msg = r ? `The chapel yields the ${RELICS[r].name} — the listening thing takes 6 hull.` : 'Empty. The listening thing takes 6 hull.';
  } else if (fx === 'gold') { S.gold += 55; sfx.gold(); msg = 'Salvaged 55 ⚙ from the deck.'; }
  else if (fx === 'heal') { S.hp = Math.min(S.maxHp, S.hp + 5); sfx.heal(); msg = 'Quiet water. Mended 5 hull.'; }
  else if (fx === 'removeHeal') {
    const i = ri(0, S.deck.length - 1); const [gone] = S.deck.splice(i, 1);
    S.hp = Math.min(S.maxHp, S.hp + 12);
    msg = `The font takes ${CARDS[gone.id].name}. Mended 12 hull.`;
  } else if (fx === 'upgrade') {
    const pool = S.deck.filter((c) => !c.up);
    if (pool.length) { const c = pick(pool); c.up = true; msg = `${CARDS[c.id].name} upgraded by the warm water.`; }
    else msg = 'The water is merely warm.';
  } else if (fx === 'buyRelic') {
    if (S.gold >= 40) {
      S.gold -= 40; const r = randomRelic(); if (r) gainRelic(r);
      msg = r ? `The shrine accepts. Relic: ${RELICS[r].name}.` : 'The shrine accepts your salvage.';
    } else msg = 'Not enough salvage — the teeth chatter, disappointed.';
  } else if (fx === 'maxHpGold') {
    S.maxHp -= 4; S.hp = Math.min(S.hp, S.maxHp); S.gold += 90; sfx.gold();
    msg = 'A memory fades. +90 ⚙, −4 max hull.';
  } else if (fx === 'rareCard') {
    const c = { id: pick(cardPool('rare')), up: false }; S.deck.push(c);
    msg = `She teaches you ${CARDS[c.id].name}.`;
  } else msg = 'You drift on. The trench keeps its secrets.';
  if (S.hp <= 0) { endRun(false); return; }
  showChoice(`<h2>🌊</h2><p class="sub" style="font-size:18px">${msg}</p>
    <button class="bigBtn" id="evOk">SWIM ON ▸</button>`);
  $('#evOk').addEventListener('click', afterNode);
  renderHud();
}

// ---------- end of run ----------
function endRun(won) {
  hideScreens();
  if (won) sfx.win(); else sfx.bell();
  const mins = Math.max(1, Math.round((Date.now() - S.startedAt) / 60000));
  $('#endPanel').innerHTML = `
    <h1>${won ? '🔔 THE BELL IS <span>SILENT</span>' : '🌊 THE TRENCH <span>CLAIMS YOU</span>'}</h1>
    <p class="sub">${won
      ? 'The Leviathan sinks past the cathedral roof, and dawn-light spears the water for the first time in a century. The lantern-keeper rises, relics in tow.'
      : `Your lantern gutters out at depth ${S.deepest} of ${ROWS}. Somewhere below, the Ninth Bell tolls once — for you.`}</p>
    <div class="statRow">
      <div class="statBox"><b>${S.deepest}/${ROWS}</b><small>DEPTH REACHED</small></div>
      <div class="statBox"><b>${S.kills}</b><small>CREATURES SUNK</small></div>
      <div class="statBox"><b>${S.deck.length}</b><small>FINAL DECK</small></div>
      <div class="statBox"><b>${S.relics.length}</b><small>RELICS</small></div>
      <div class="statBox"><b>${S.gold} ⚙</b><small>SALVAGE</small></div>
      <div class="statBox"><b>${mins}m</b><small>DIVE TIME</small></div>
    </div>
    <p class="sub" style="font-size:13px">Seed ${S.seed} — replay the same trench, or dive a new one.</p>
    <button class="bigBtn" id="againBtn">⚓ DIVE AGAIN</button>
    <button class="ghostBtn" id="sameSeedBtn">REPLAY SEED ${S.seed}</button>`;
  $('#endScreen').classList.add('on');
  $('#againBtn').addEventListener('click', () => startGame(ri(1, 999999)));
  $('#sameSeedBtn').addEventListener('click', () => startGame(S.seed));
  renderHud();
}

// ---------- deck viewer ----------
function showDeck() {
  const sorted = [...S.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  showChoice(`<h2>🃏 YOUR DECK — ${S.deck.length} CARDS</h2>
    <p class="sub">Relics: ${S.relics.length ? S.relics.map((id) => `<b style="color:#d9d2ff">${RELICS[id].name}</b>`).join(' · ') : 'none yet — elites and caches hold them.'}</p>
    <div class="deckGrid">${sorted.map((c) => cardHtml(c)).join('')}</div>
    <button class="bigBtn" id="deckClose" style="font-size:16px;padding:11px 30px">CLOSE</button>`);
  $('#deckClose').addEventListener('click', () => {
    hideScreens();
    if (C && !C.over) renderCombat(); else if (!C) showMap();
  });
}

// ---------- boot / screenshot staging ----------
function startGame(seed) {
  newRun(seed);
  hideScreens();
  renderHud();
  $('#hero').innerHTML = `<div class="art">${heroArt()}</div>
    <div class="nameplate">⚓ Lantern-Keeper</div>
    <div class="hpbar"><div class="hpfill" style="transform:scaleX(1)"></div>
    <div class="hptext">${S.hp} / ${S.maxHp} hull</div></div>`;
  showMap();
}

function stageShot(kind) {
  // Deterministic mid-run states for screenshots, built with the real engine.
  newRun(20261213);
  S.relics = ['compass', 'pearl', 'tooth'];
  S.gold = 164;
  S.deck.push({ id: 'depthcharge', up: false }, { id: 'crush', up: true },
              { id: 'overclock', up: false }, { id: 'barnacle', up: false },
              { id: 'whirlpool', up: false });
  // walk a plausible route so the chart shows progress
  const routeCols = [1, 1, 2, 1, 2, 1];
  routeCols.forEach((col, r) => {
    const n = S.map[r][col]; n.done = true; S.nodeId = n.id; S.floor = r;
  });
  S.deepest = 7;
  if (kind === 'map') { S.hp = 54; renderHud(); showMap(); return; }
  let node;
  if (kind === 'boss') {
    for (let r = 6; r < ROWS - 1; r++) { const n = S.map[r][1]; n.done = true; }
    node = S.map[ROWS - 1][0];
    S.floor = ROWS - 1; S.deepest = ROWS;
  } else {
    node = S.map[6][1];
    node.type = 'battle';
    S.floor = 6;
  }
  S.nodeId = node.id; node.done = true;
  startCombat(node);
  // sculpt a readable mid-fight: pressure up, block on, intents showing, strong hand
  C.turn = 4;
  C.pressure = kind === 'boss' ? 7 : 4;
  C.block = 9; C.strength = 2;
  S.hp = kind === 'boss' ? 47 : 58;
  if (kind === 'boss') {
    C.enemies[0].hp = 132;
    C.hand = [{ id: 'leviathan', up: true }, { id: 'crush', up: true },
              { id: 'abyssal', up: false }, { id: 'vent', up: false }, { id: 'heart', up: false }];
    C.energy = 3;
    log('🔔 The bell tolls — Pressure <b>7</b>: attacks +3, but the hull strains. Vent or strike now!');
  } else {
    C.enemies = C.enemies.slice(0, 2);
    if (C.enemies.length === 1) {
      // force a two-creature frame so intents read clearly
      const extra = { uid: 9, kind: 'jelly', name: ENEMIES.jelly.name, art: 'jelly', scale: .92,
        hp: 21, maxHp: 30, block: 0, strength: 0, weak: 0, vuln: 1, poison: 3, moveIdx: 1, intent: null };
      chooseIntent(extra); C.enemies.push(extra);
    }
    C.enemies[0].hp = Math.round(C.enemies[0].maxHp * .62);
    C.enemies[0].poison = 3;
    C.hand = [{ id: 'depthcharge', up: false }, { id: 'harpoon', up: true },
              { id: 'bulkhead', up: false }, { id: 'lantern', up: false }, { id: 'whirlpool', up: false }];
    C.energy = 3;
    log('Turn 4 — Pressure <b>4</b>: attacks +2 damage. The Jelly Wraith is about to sting; Depth Charge hits <b>ALL</b> enemies.');
  }
  banner('');
  renderCombat();
  if (kind === 'reward') {
    C.enemies.forEach((e) => e.hp = 0);
    gainRelic('bellShard');
    showChoice(`
      <h2>🏆 THE TRENCH YIELDS</h2>
      <p class="sub">Salvaged <b style="color:var(--gold)">47 ⚙</b> · Elite spoils:
      <b style="color:#d9d2ff">Bell Shard</b> — at Pressure 4+, draw 1 extra card each turn.<br>
      Draft one card into your deck (${S.deck.length} cards), or skip to keep it lean.</p>
      <div class="choiceRow">
        <div>${cardHtml({ id: 'kraken', up: false })}</div>
        <div>${cardHtml({ id: 'maelstrom', up: false })}</div>
        <div>${cardHtml({ id: 'anchor', up: true })}</div>
      </div>
      <button class="ghostBtn">SKIP — KEEP DECK LEAN</button>`);
  }
}

function boot() {
  decorate();
  const seed = Number(params.get('seed')) || ri(1, 999999);
  rng = mulberry32(seed);
  newRun(seed);
  renderHud();
  $('#hero').innerHTML = `<div class="art">${heroArt()}</div>
    <div class="nameplate">⚓ Lantern-Keeper</div>
    <div class="hpbar"><div class="hpfill" style="transform:scaleX(1)"></div>
    <div class="hptext">${S.hp} / ${S.maxHp} hull</div></div>`;
  $('#seedLine').textContent = `This dive's seed: ${seed} · add ?seed=N to the address to share a trench.`;
  const shot = params.get('shot');
  if (shot) { stageShot(shot); return; }
  $('#titleScreen').classList.add('on');
  $('#startBtn').addEventListener('click', () => startGame(seed));
  $('#dailyBtn').addEventListener('click', () => {
    const d = new Date();
    startGame(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
  });
  $('#endTurn').addEventListener('click', endTurn);
  $('#deckBtn').addEventListener('click', showDeck);
  $('#drawPile').addEventListener('click', showDeck);
  $('#discardPile').addEventListener('click', showDeck);
  $('#mapBtn').addEventListener('click', () => {
    if (C && !C.over) { showMapViewOnly(); } else if (!C) showMap();
  });
  $('#soundBtn').addEventListener('click', (e) => {
    soundOn = !soundOn;
    e.target.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
  });
  document.addEventListener('keydown', (e) => {
    if (!C || C.over || busy) return;
    if (e.key >= '1' && e.key <= '9') clickCard(Number(e.key) - 1);
    else if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); endTurn(); }
    else if (e.key === 'm' || e.key === 'M') showMapViewOnly();
    else if (e.key === 'Escape') { selectedCard = -1; hideScreens(); renderCombat(); }
  });
}
function showMapViewOnly() {
  showMap();
  // viewing mid-combat: nodes must not be clickable into a second fight
  document.querySelectorAll('.mnode.avail').forEach((el) => {
    el.classList.remove('avail');
    el.replaceWith(el.cloneNode(true));
  });
  $('#mapSub').innerHTML = 'Your chart so far. Press <span class="kbd">Esc</span> or click CHART again to return to the fight.';
  document.querySelectorAll('#mapScreen .backToFight').forEach((el) => el.remove());
  const close = document.createElement('button');
  close.className = 'bigBtn backToFight'; close.textContent = 'BACK TO THE FIGHT ▸';
  close.style.fontSize = '16px'; close.style.padding = '11px 30px';
  close.addEventListener('click', () => { close.remove(); hideScreens(); if (C) renderCombat(); });
  $('#mapScreen .panel').appendChild(close);
}
boot();
