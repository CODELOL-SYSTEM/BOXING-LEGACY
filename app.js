/* =====================================================================
   BOXING LEGACY – THE ROAD TO GLORY
   Fichier unique : app.js  (avec index.html)
   Three.js 0.160 (chargé via importmap dans index.html)

   Contenu : squelette complet (19 os) + peau skinnée, cinématique inverse
   (bras/jambes), combat en 1re personne, collisions par zones, endurance,
   équilibre, IA (6 styles), blessures (bleus, gonflements, coupures, sang)
   intégrées aux textures / couleurs de sommets, sueur, arbitre, public,
   rounds, décision / KO / arrêt de l'arbitre, sauvegardes locales.
   ===================================================================== */
import * as THREE from 'three';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const $ = (id) => document.getElementById(id);

/* ============================ TEXTES FR / EN ============================ */
const I18N = {
  fr: {
    sub: 'THE ROAD TO GLORY', quick: 'COMBAT RAPIDE', boxer: 'MON BOXEUR', settings: 'PARAMÈTRES',
    back: 'RETOUR', start: 'COMBATTRE', resume: 'REPRENDRE', quit: 'QUITTER LE COMBAT', rematch: 'REVANCHE', tomenu: 'MENU PRINCIPAL',
    record: 'Bilan', opponent: 'ADVERSAIRE', difficulty: 'Difficulté', roundLen: 'Durée des rounds', style: 'Style',
    d1: 'Débutant', d2: 'Amateur', d3: 'Confirmé', d4: 'Pro', d5: 'Légende',
    s_aggressive: 'Agressif', s_defensive: 'Défensif', s_technical: 'Technique', s_counter: 'Contreur', s_allround: 'Polyvalent', s_adaptive: 'Adaptatif',
    forward: 'Avancer', back_k: 'Reculer', left: 'Gauche', right: 'Droite', dodge: 'Esquive', guard: 'Garde', cross: 'Direct droit', upper: 'Uppercut',
    controls: 'COMMANDES', mouse_note: 'Souris : orientation (viser haut = tête, bas = corps) · Clic gauche : jab · Clic droit : crochet',
    press: 'Appuyez sur une touche…', reset_keys: 'Réinitialiser les touches',
    lang: 'Langue', sens: 'Sensibilité souris', vol: 'Volume', shadows: 'Ombres dynamiques',
    first: 'Prénom', last: 'Nom', nation: 'Nationalité', skin: 'Teint', hair: 'Coiffure', hair_none: 'Chauve', hair_buzz: 'Rasé', hair_short: 'Court',
    hairColor: 'Couleur des cheveux', beard: 'Barbe', height: 'Taille', build: 'Morphologie', shorts: 'Short', gloves: 'Gants', boxer_note: 'Les modifications sont enregistrées automatiquement.',
    round: 'ROUND', rest: 'REPOS', fight: 'BOXEZ !', ko: 'KO !', tko: 'ARRÊT DE L’ARBITRE', decision: 'DÉCISION', win: 'VICTOIRE', lose: 'DÉFAITE', draw: 'MATCH NUL',
    knockdown: 'KNOCK-DOWN', getup: 'Martelez ESPACE pour vous relever', hp: 'Santé', st: 'Endurance', bal: 'Équilibre',
    judges: 'Cartons des juges', total: 'Total', by_ko: 'par KO', by_tko: 'par arrêt de l’arbitre', by_dec: 'par décision', paused: 'PAUSE',
    stats: 'Statistiques', landed: 'Coups touchés', thrown: 'Coups lancés', kds: 'Knock-downs',
    hint: (k) => `${k.forward}${k.left}${k.back_}${k.right} bouger · Clic gauche jab · Clic droit crochet · ${k.cross} direct · ${k.upper} uppercut · ${k.dodge} esquive · ${k.guard} garde · Échap pause`,
    ann_intro: (a, b) => `Mesdames et messieurs, dans le coin rouge, ${a}. Dans le coin bleu, ${b}. Boxeurs, serrez-vous la main. Que le meilleur gagne !`,
    ann_round: (n) => `Round ${n}`, ann_win: (n, how) => `Et le vainqueur ${how}, ${n} !`,
    how_ko: 'par KO', how_tko: 'par arrêt de l’arbitre', how_dec: 'à la décision des juges', ann_draw: 'Le combat se termine sur un match nul.',
  },
  en: {
    sub: 'THE ROAD TO GLORY', quick: 'QUICK FIGHT', boxer: 'MY BOXER', settings: 'SETTINGS',
    back: 'BACK', start: 'FIGHT', resume: 'RESUME', quit: 'QUIT FIGHT', rematch: 'REMATCH', tomenu: 'MAIN MENU',
    record: 'Record', opponent: 'OPPONENT', difficulty: 'Difficulty', roundLen: 'Round length', style: 'Style',
    d1: 'Beginner', d2: 'Amateur', d3: 'Contender', d4: 'Pro', d5: 'Legend',
    s_aggressive: 'Aggressive', s_defensive: 'Defensive', s_technical: 'Technical', s_counter: 'Counter-puncher', s_allround: 'All-round', s_adaptive: 'Adaptive',
    forward: 'Forward', back_k: 'Back', left: 'Left', right: 'Right', dodge: 'Dodge', guard: 'Guard', cross: 'Cross', upper: 'Uppercut',
    controls: 'CONTROLS', mouse_note: 'Mouse: look (aim high = head, low = body) · Left click: jab · Right click: hook',
    press: 'Press a key…', reset_keys: 'Reset keys',
    lang: 'Language', sens: 'Mouse sensitivity', vol: 'Volume', shadows: 'Dynamic shadows',
    first: 'First name', last: 'Last name', nation: 'Nationality', skin: 'Skin tone', hair: 'Hairstyle', hair_none: 'Bald', hair_buzz: 'Buzz cut', hair_short: 'Short',
    hairColor: 'Hair colour', beard: 'Beard', height: 'Height', build: 'Build', shorts: 'Shorts', gloves: 'Gloves', boxer_note: 'Changes are saved automatically.',
    round: 'ROUND', rest: 'REST', fight: 'BOX!', ko: 'KO!', tko: 'REFEREE STOPPAGE', decision: 'DECISION', win: 'VICTORY', lose: 'DEFEAT', draw: 'DRAW',
    knockdown: 'KNOCKDOWN', getup: 'Mash SPACE to get up', hp: 'Health', st: 'Stamina', bal: 'Balance',
    judges: 'Judges’ scorecards', total: 'Total', by_ko: 'by KO', by_tko: 'by referee stoppage', by_dec: 'by decision', paused: 'PAUSED',
    stats: 'Statistics', landed: 'Punches landed', thrown: 'Punches thrown', kds: 'Knockdowns',
    hint: (k) => `${k.forward}${k.left}${k.back_}${k.right} move · Left click jab · Right click hook · ${k.cross} cross · ${k.upper} uppercut · ${k.dodge} dodge · ${k.guard} guard · Esc pause`,
    ann_intro: (a, b) => `Ladies and gentlemen, in the red corner, ${a}. In the blue corner, ${b}. Boxers, shake hands. May the best fighter win!`,
    ann_round: (n) => `Round ${n}`, ann_win: (n, how) => `And the winner ${how}, ${n}!`,
    how_ko: 'by knockout', how_tko: 'by referee stoppage', how_dec: 'by decision', ann_draw: 'The fight ends in a draw.',
  },
};

/* ============================== SAUVEGARDE ============================== */
const SAVE_KEY = 'boxing_legacy_save_v2';
const DEF_SAVE = {
  lang: (typeof navigator !== 'undefined' && (navigator.language || 'fr').toLowerCase().startsWith('fr')) ? 'fr' : 'en',
  sens: 1, vol: 0.8, shadows: true,
  keys: { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', dodge: 'Space', guard: 'ShiftLeft', cross: 'KeyE', upper: 'KeyR' },
  boxer: { first: 'Alex', last: 'Martin', nat: 'FR', skin: '#c58a68', hair: 'short', hairColor: '#1b1410', beard: 0.2, height: 1.82, build: 1.0, shorts: '#1c3eaa', gloves: '#b01818' },
  record: { w: 0, l: 0, d: 0, ko: 0 }, opp: 0, diff: 3, roundLen: 90,
};
function loadSave() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch (e) { s = {}; }
  return { ...DEF_SAVE, ...s, keys: { ...DEF_SAVE.keys, ...(s.keys || {}) }, boxer: { ...DEF_SAVE.boxer, ...(s.boxer || {}) }, record: { ...DEF_SAVE.record, ...(s.record || {}) } };
}
let SAVE = loadSave();
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* stockage indisponible */ } }
const L = () => I18N[SAVE.lang] || I18N.fr;
const t = (k, ...a) => { const v = L()[k]; return typeof v === 'function' ? v(...a) : (v === undefined ? k : v); };
const flag = (c) => String.fromCodePoint(...[...c.toUpperCase()].map((ch) => 127397 + ch.charCodeAt(0)));
const NATIONS = ['FR', 'US', 'GB', 'ES', 'MX', 'BR', 'DE', 'IT', 'JP', 'RU', 'GH', 'NG', 'CU', 'MA', 'DZ', 'AR', 'CA', 'IE'];

/* ================================= AUDIO ================================= */
class Sfx {
  constructor() { this.ctx = null; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = SAVE.vol; this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    this.noise = buf;
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6;
    this.crowdGain = this.ctx.createGain(); this.crowdGain.gain.value = 0.0;
    src.connect(bp); bp.connect(this.crowdGain); this.crowdGain.connect(this.master); src.start();
  }
  setVol(v) { if (this.master) this.master.gain.value = v; }
  crowd(level) { if (this.crowdGain) this.crowdGain.gain.setTargetAtTime(0.05 + level * 0.30, this.ctx.currentTime, 0.25); }
  burst(dur, freq, q, gain, type = 'lowpass') {
    if (!this.ctx) return;
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(c.currentTime, Math.random()); s.stop(c.currentTime + dur + 0.05);
  }
  tone(freq, dur, gain, type = 'sine', slideTo = null) {
    if (!this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    o.connect(g); g.connect(this.master); o.start(); o.stop(c.currentTime + dur + 0.05);
  }
  punch(pw, blocked) {
    if (blocked) { this.burst(0.12, 900, 0.8, 0.5 * pw, 'lowpass'); this.tone(150, 0.12, 0.25 * pw, 'sine', 80); }
    else { this.burst(0.16, 1400, 0.7, 0.9 * pw, 'lowpass'); this.tone(110, 0.2, 0.55 * pw, 'sine', 45); }
  }
  whoosh(sp) { this.burst(0.18, 1800 + sp * 300, 1.2, 0.10 + 0.1 * sp, 'bandpass'); }
  step() { this.burst(0.05, 500, 0.7, 0.05, 'lowpass'); }
  bell(n) { for (let i = 0; i < n; i++) setTimeout(() => { this.tone(880, 1.4, 0.35, 'sine'); this.tone(1760, 1.0, 0.18, 'sine'); this.tone(2640, 0.7, 0.08, 'sine'); }, i * 330); }
  thud() { this.burst(0.35, 300, 0.6, 0.9, 'lowpass'); this.tone(60, 0.4, 0.7, 'sine', 30); }
}
const sfx = new Sfx();
function say(text) {
  try {
    if (!('speechSynthesis' in window) || SAVE.vol <= 0.02) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SAVE.lang === 'fr' ? 'fr-FR' : 'en-US'; u.volume = Math.min(1, SAVE.vol); u.rate = 0.95; u.pitch = 0.8;
    speechSynthesis.speak(u);
  } catch (e) { /* synthèse vocale indisponible */ }
}

/* =============================== PARTICULES =============================== */
class Fx {
  constructor(scene) {
    this.N = 260; this.i = 0;
    this.pos = new Float32Array(this.N * 3); this.vel = new Float32Array(this.N * 3);
    this.col = new Float32Array(this.N * 3); this.life = new Float32Array(this.N);
    for (let i = 0; i < this.N; i++) this.pos[i * 3 + 1] = -100;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.02, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false }));
    this.pts.frustumCulled = false; scene.add(this.pts);
  }
  burst(p, dir, n, r, g, b, speed) {
    for (let k = 0; k < n; k++) {
      const i = this.i; this.i = (this.i + 1) % this.N;
      this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
      this.vel[i * 3] = dir.x * speed + rand(-1, 1) * speed * 0.6;
      this.vel[i * 3 + 1] = dir.y * speed + rand(0.2, 1.4) * speed * 0.6;
      this.vel[i * 3 + 2] = dir.z * speed + rand(-1, 1) * speed * 0.6;
      this.col[i * 3] = r; this.col[i * 3 + 1] = g; this.col[i * 3 + 2] = b;
      this.life[i] = rand(0.35, 0.8);
    }
  }
  sweat(p, dir, n) { this.burst(p, dir, n, 0.85, 0.9, 0.98, 1.3); }
  blood(p, dir, n) { this.burst(p, dir, n, 0.42, 0.03, 0.04, 1.0); }
  update(dt) {
    for (let i = 0; i < this.N; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt; this.vel[i * 3 + 1] -= 9.8 * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.pos[i * 3 + 1] < 0.01 || this.life[i] <= 0) { this.life[i] = 0; this.pos[i * 3 + 1] = -100; }
    }
    this.pts.geometry.attributes.position.needsUpdate = true;
    this.pts.geometry.attributes.color.needsUpdate = true;
  }
}

/* ==================== SQUELETTE ET GÉOMÉTRIE SKINNÉE ==================== */
// 19 os. Pose de repos : bras et jambes pendants (axe -Y), personnage tourné vers -Z.
const BONE_LIST = [
  ['hips', null, 0, 0.98, 0], ['spine', 'hips', 0, 1.08, 0], ['chest', 'spine', 0, 1.28, 0],
  ['neck', 'chest', 0, 1.50, 0], ['head', 'neck', 0, 1.58, 0],
  ['clavL', 'chest', -0.05, 1.44, 0], ['armL', 'clavL', -0.19, 1.44, 0], ['foreL', 'armL', -0.19, 1.14, 0], ['handL', 'foreL', -0.19, 0.88, 0],
  ['clavR', 'chest', 0.05, 1.44, 0], ['armR', 'clavR', 0.19, 1.44, 0], ['foreR', 'armR', 0.19, 1.14, 0], ['handR', 'foreR', 0.19, 0.88, 0],
  ['thighL', 'hips', -0.10, 0.96, 0], ['shinL', 'thighL', -0.10, 0.52, 0], ['footL', 'shinL', -0.10, 0.10, 0],
  ['thighR', 'hips', 0.10, 0.96, 0], ['shinR', 'thighR', 0.10, 0.52, 0], ['footR', 'shinR', 0.10, 0.10, 0],
];
const BI = {}; BONE_LIST.forEach((b, i) => { BI[b[0]] = i; });
const sk2 = (a, b, w) => [a, b, a, 0, 1 - w, w, 0, 0];

class GeoBuilder {
  constructor() { this.pos = []; this.col = []; this.si = []; this.sw = []; this.idx = []; }
  get n() { return this.pos.length / 3; }
  P(i) { return new V3(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); }
  addTube(rings, segs, capS, capE) {
    const base = this.n, R = rings.length;
    for (const r of rings) {
      for (let j = 0; j < segs; j++) {
        const a = j / segs * Math.PI * 2, c = Math.cos(a) * r.rx, s = Math.sin(a) * r.rz;
        this.pos.push(r.c.x + r.u.x * c + r.v.x * s, r.c.y + r.u.y * c + r.v.y * s, r.c.z + r.u.z * c + r.v.z * s);
        this.col.push(r.col.r, r.col.g, r.col.b);
        this.si.push(r.sk[0], r.sk[1], r.sk[2], r.sk[3]);
        this.sw.push(r.sk[4], r.sk[5], r.sk[6], r.sk[7]);
      }
    }
    const A = this.P(base), B = this.P(base + 1), C = this.P(base + segs);
    const nrm = new V3().crossVectors(C.clone().sub(A), B.clone().sub(A));
    const flip = nrm.dot(A.clone().sub(rings[0].c)) < 0;
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < segs; j++) {
      const a = base + i * segs + j, b = base + i * segs + (j + 1) % segs, c = base + (i + 1) * segs + j, d = base + (i + 1) * segs + (j + 1) % segs;
      if (!flip) this.idx.push(a, c, b, b, c, d); else this.idx.push(a, b, c, b, d, c);
    }
    const cap = (ri, outward) => {
      const r = rings[ri], ci = this.n;
      this.pos.push(r.c.x, r.c.y, r.c.z); this.col.push(r.col.r, r.col.g, r.col.b);
      this.si.push(r.sk[0], r.sk[1], r.sk[2], r.sk[3]); this.sw.push(r.sk[4], r.sk[5], r.sk[6], r.sk[7]);
      const s0 = base + ri * segs, cc = this.P(ci);
      const nn = new V3().crossVectors(this.P(s0).sub(cc), this.P(s0 + 1).sub(cc));
      const fl = nn.dot(outward) < 0;
      for (let j = 0; j < segs; j++) { const a = s0 + j, b = s0 + (j + 1) % segs; if (fl) this.idx.push(ci, b, a); else this.idx.push(ci, a, b); }
    };
    if (capS) cap(0, rings[0].c.clone().sub(rings[1].c));
    if (capE) cap(R - 1, rings[R - 1].c.clone().sub(rings[R - 2].c));
  }
  toGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.idx); g.computeVertexNormals();
    return g;
  }
}

// Anneaux le long d'un membre : l'os propriétaire garde le centre, les extrémités se mélangent avec l'os voisin.
function limbRings(A, B, o) {
  const d = B.clone().sub(A), len = d.length(); d.normalize();
  const helper = Math.abs(d.z) > 0.9 ? new V3(1, 0, 0) : new V3(0, 0, 1);
  const u = new V3().crossVectors(d, helper).normalize(), v = new V3().crossVectors(d, u).normalize();
  const ts = o.ts || [0, 0.07, 0.22, 0.42, 0.62, 0.82, 0.94, 1];
  const P = o.parent >= 0 ? o.parent : o.own, C = o.child >= 0 ? o.child : o.own;
  return ts.map((tt) => {
    const wp = o.parent >= 0 ? 0.5 * (1 - smooth(0, 0.3, tt)) : 0, wc = o.child >= 0 ? 0.5 * smooth(0.7, 1, tt) : 0;
    const r = lerp(o.r0, o.r1, tt) + (o.bulge || 0) * Math.sin(Math.PI * tt);
    return { c: A.clone().addScaledVector(d, tt * len), u, v, rx: r, rz: r * (o.flat || 1), sk: [o.own, P, C, 0, 1 - wp - wc, wp, wc, 0], col: o.col };
  });
}

function buildParts(R, cfg, cloth) {
  const wb = cfg.build || 1, rw = (r) => r * wb;
  const skin = new THREE.Color(cfg.skin);
  const cT = cloth.torso || skin, cA = cloth.arm || skin, cL = cloth.leg || skin;
  const cShorts = new THREE.Color(cfg.shorts || '#1c3eaa'), white = new THREE.Color('#ece9e0'), cShoe = new THREE.Color(cloth.shoes || '#15151a');
  const body = new GeoBuilder(), shorts = new GeoBuilder(), shoes = new GeoBuilder(), tape = new GeoBuilder();
  const X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1);

  const spec = [[0.88, 0.150, 0.105, 'hips', 'hips', 0], [0.96, 0.165, 0.112, 'hips', 'hips', 0], [1.04, 0.158, 0.108, 'hips', 'spine', 0.35],
    [1.12, 0.150, 0.104, 'spine', 'spine', 0], [1.20, 0.152, 0.106, 'spine', 'chest', 0.3], [1.28, 0.175, 0.118, 'spine', 'chest', 0.5],
    [1.36, 0.200, 0.136, 'chest', 'chest', 0], [1.44, 0.205, 0.122, 'chest', 'chest', 0], [1.50, 0.150, 0.098, 'chest', 'neck', 0.45], [1.545, 0.060, 0.058, 'neck', 'neck', 0]];
  body.addTube(spec.map(([y, rx, rz, a, b, w]) => ({ c: new V3(0, y, 0), u: X, v: Z, rx: rx * wb, rz: rz * wb, sk: sk2(BI[a], BI[b], w), col: cT })), 20, true, false);
  body.addTube(limbRings(new V3(0, 1.50, 0), new V3(0, 1.62, 0), { r0: 0.056, r1: 0.050, own: BI.neck, parent: BI.chest, child: BI.head, col: skin }), 12, false, false);

  // ceinture / short
  const pel = [[1.075, 0.172, 0.122, 0.3], [1.02, 0.186, 0.131, 0], [0.95, 0.198, 0.139, 0], [0.88, 0.200, 0.141, 0]];
  if (!cloth.noShorts) {
    shorts.addTube(pel.map(([y, rx, rz, w]) => ({ c: new V3(0, y, 0), u: X, v: Z, rx: rx * wb, rz: rz * wb, sk: sk2(BI.hips, BI.spine, w), col: cShorts })), 22, false, false);
    tape.addTube([[1.088, 0.176, 0.125], [1.050, 0.178, 0.126]].map(([y, rx, rz]) => ({ c: new V3(0, y, 0), u: X, v: Z, rx: rx * wb, rz: rz * wb, sk: sk2(BI.hips, BI.spine, 0.2), col: white })), 22, false, false);
  }

  for (const sd of [-1, 1]) {
    const S = sd < 0 ? 'L' : 'R';
    const ar = R['arm' + S], fo = R['fore' + S], ha = R['hand' + S], th = R['thigh' + S], sh = R['shin' + S], ft = R['foot' + S];
    body.addTube(limbRings(new V3(sd * 0.03 * wb, 1.445, 0), ar.clone(), { r0: rw(0.052), r1: rw(0.062), own: BI['clav' + S], parent: BI.chest, child: BI['arm' + S], col: cA }), 12);
    body.addTube(limbRings(ar, fo, { r0: rw(0.062), r1: rw(0.045), bulge: rw(0.006), own: BI['arm' + S], parent: BI['clav' + S], child: BI['fore' + S], col: cA }), 14);
    body.addTube(limbRings(fo, ha, { r0: rw(0.045), r1: rw(0.034), bulge: rw(0.004), own: BI['fore' + S], parent: BI['arm' + S], child: BI['hand' + S], col: skin }), 14);
    body.addTube(limbRings(ha, ha.clone().add(new V3(0, -0.07, 0)), { r0: 0.034, r1: 0.038, own: BI['hand' + S], parent: BI['fore' + S], child: -1, col: skin }), 10, false, true);
    body.addTube(limbRings(th, sh, { r0: rw(0.092), r1: rw(0.062), bulge: rw(0.010), own: BI['thigh' + S], parent: BI.hips, child: BI['shin' + S], col: cL }), 14);
    body.addTube(limbRings(sh, ft, { r0: rw(0.060), r1: rw(0.040), bulge: rw(0.010), own: BI['shin' + S], parent: BI['thigh' + S], child: BI['foot' + S], col: cL }), 14);
    if (!cloth.noShorts) shorts.addTube(limbRings(new V3(th.x, 0.97, 0), new V3(th.x, 0.66, 0), { r0: rw(0.122), r1: rw(0.113), own: BI['thigh' + S], parent: BI.hips, child: -1, col: cShorts }), 16);
    // bandage du poignet
    tape.addTube(limbRings(fo.clone().lerp(ha, 0.62), ha.clone().add(new V3(0, -0.012, 0)), { r0: rw(0.046), r1: rw(0.040), own: BI['fore' + S], parent: BI['arm' + S], child: BI['hand' + S], col: white, ts: [0, 0.3, 0.7, 1] }), 14, false, false);
    // chaussure
    const sp = [[0.075, 0.075, 0.040, 0.048, 0.30], [0.070, 0.020, 0.046, 0.050, 0.12], [0.062, -0.050, 0.048, 0.046, 0], [0.052, -0.120, 0.047, 0.038, 0], [0.045, -0.190, 0.034, 0.030, 0]];
    shoes.addTube(sp.map(([y, z, rx, ry, w]) => ({ c: new V3(ft.x, y, z), u: X, v: Y, rx, rz: ry, sk: sk2(BI['foot' + S], BI['shin' + S], w), col: cShoe })), 14, true, true);
    shoes.addTube(limbRings(new V3(ft.x, 0.17, 0), new V3(ft.x, 0.085, 0), { r0: 0.050, r1: 0.052, own: BI['foot' + S], parent: BI['shin' + S], child: -1, col: cShoe }), 14, false, false);
  }
  return { body, shorts, shoes, tape };
}

/* ----- Tête : ellipsoïde déformé (arcades, orbites, nez, pommettes, lèvres, menton) ----- */
const HEAD_C = new V3(0, 1.695, 0), HEAD_R = { x: 0.088, y: 0.115, z: 0.102 };
const fdir = (nx, ny) => new V3(nx, ny, -Math.sqrt(Math.max(0.0001, 1 - nx * nx - ny * ny))).normalize();
const angBetween = (a, b) => Math.acos(clamp(a.x * b.x + a.y * b.y + a.z * b.z, -1, 1));
function dirToUV(d) {
  let phi = Math.atan2(d.z, -d.x); if (phi < 0) phi += Math.PI * 2;
  return { u: phi / (Math.PI * 2), v: 1 - Math.acos(clamp(d.y, -1, 1)) / Math.PI };
}
function buildHeadGeometry() {
  const ws = 48, hs = 36, geo = new THREE.SphereGeometry(1, ws, hs), pos = geo.attributes.position, N = pos.count;
  const dirs = new Float32Array(N * 3), base = new Float32Array(N * 3), n = new V3();
  const G = (d, c, sig, amp) => amp * Math.exp(-Math.pow(angBetween(d, c) / sig, 2));
  const F = { bL: fdir(-0.34, 0.30), bR: fdir(0.34, 0.30), bM: fdir(0, 0.32), eL: fdir(-0.30, 0.10), eR: fdir(0.30, 0.10), nb: fdir(0, 0.02), nt: fdir(0, -0.18),
    aL: fdir(-0.09, -0.18), aR: fdir(0.09, -0.18), cL: fdir(-0.50, -0.18), cR: fdir(0.50, -0.18), lip: fdir(0, -0.42), gr: fdir(0, -0.46), ch: fdir(0, -0.68) };
  for (let i = 0; i < N; i++) {
    n.fromBufferAttribute(pos, i).normalize(); dirs.set([n.x, n.y, n.z], i * 3);
    let d = G(n, F.bL, 0.30, 0.010) + G(n, F.bR, 0.30, 0.010) + G(n, F.bM, 0.35, 0.006) - G(n, F.eL, 0.20, 0.012) - G(n, F.eR, 0.20, 0.012)
      + G(n, F.nb, 0.14, 0.014) + G(n, F.nt, 0.16, 0.030) + G(n, F.aL, 0.10, 0.012) + G(n, F.aR, 0.10, 0.012)
      + G(n, F.cL, 0.28, 0.010) + G(n, F.cR, 0.28, 0.010) + G(n, F.lip, 0.17, 0.010) - G(n, F.gr, 0.06, 0.004) + G(n, F.ch, 0.22, 0.016);
    const sx = 1 - 0.20 * smooth(-0.1, -0.9, n.y);
    base[i * 3] = HEAD_C.x + n.x * HEAD_R.x * sx + n.x * d;
    base[i * 3 + 1] = HEAD_C.y + n.y * HEAD_R.y + n.y * d;
    base[i * 3 + 2] = HEAD_C.z + n.z * HEAD_R.z + n.z * d;
  }
  pos.array.set(base); pos.needsUpdate = true;
  const si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { si[i * 4] = BI.head; sw[i * 4] = 1; }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  geo.computeVertexNormals(); fixSphereNormals(geo, ws, hs);
  return { geo, ws, hs, dirs, base, swell: new Float32Array(N) };
}
function fixSphereNormals(geo, ws, hs) {
  const nr = geo.attributes.normal, a = nr.array, row = ws + 1;
  for (let iy = 0; iy <= hs; iy++) {
    const i0 = iy * row, i1 = i0 + ws;
    if (iy === 0 || iy === hs) {
      let x = 0, y = 0, z = 0;
      for (let k = 0; k <= ws; k++) { x += a[(i0 + k) * 3]; y += a[(i0 + k) * 3 + 1]; z += a[(i0 + k) * 3 + 2]; }
      const l = Math.hypot(x, y, z) || 1;
      for (let k = 0; k <= ws; k++) { a[(i0 + k) * 3] = x / l; a[(i0 + k) * 3 + 1] = y / l; a[(i0 + k) * 3 + 2] = z / l; }
    } else {
      const x = a[i0 * 3] + a[i1 * 3], y = a[i0 * 3 + 1] + a[i1 * 3 + 1], z = a[i0 * 3 + 2] + a[i1 * 3 + 2], l = Math.hypot(x, y, z) || 1;
      a[i0 * 3] = a[i1 * 3] = x / l; a[i0 * 3 + 1] = a[i1 * 3 + 1] = y / l; a[i0 * 3 + 2] = a[i1 * 3 + 2] = z / l;
    }
  }
  nr.needsUpdate = true;
}
