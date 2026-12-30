/* The Banutz logo in 3D.
   One coin takes the place of the first "a". Front: the stamped A with black cat ears. Back: Banutz, a nosy tuxedo cat with a big nose, in nine feelings.
   You can pet it, poke it and give it a treat: logo.pet(), logo.act('scratch'), logo.act('treat'), logo.act('bite').
   The head is a photo-real picture pushed into relief, so the nose sticks out, light moves over it, and it blinks and sniffs.
   Use: const logo = BanutzLogo(canvas, { path: 'cat/' }); await logo.ready; logo.mood('happy'); logo.side('A'); then logo.step(seconds) and logo.render() each frame.
   Needs three.js r149 (window.THREE), shapes.js (window.SHAPES) and the pictures in the cat folder. */
window.BanutzLogo = function (canvas, opt = {}) {
  const T = THREE, S = window.SHAPES, PI = Math.PI;
  const hex = h => new T.Color(h).convertSRGBToLinear();
  const small0 = v => Math.max(v, .0001), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- renderer, camera, light ---------- */
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.outputEncoding = T.sRGBEncoding; gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 100);
  {
    const s = new T.Scene(), glow = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: hex(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: hex('#8f86ad'), side: T.BackSide })));
    glow('#ffffff', 5, 12, 7, -3, 11, 5); glow('#ffffff', 3.2, 4, 10, -12, 3, 5); glow('#ffe9c0', 2.4, 4, 9, 12, 2, 4);
    glow('#ffffff', 1.5, 9, 4, 2, 3, 14); glow('#4a3f78', .7, 26, 26, 0, -13, 0); glow('#5a4a2a', .6, 5, 12, 7, 0, 12);
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(s, .035).texture; p.dispose();
  }
  const key = new T.DirectionalLight(0xffffff, .9); key.position.set(-3, 5, 6); scene.add(key);

  /* ---------- shapes and materials ---------- */
  const raw = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer, geos = {};
  const shape = n => geos[n] || (geos[n] = (() => {
    const d = S[n], g = new T.BufferGeometry(), p = new Int16Array(raw(d.p)), f = new Float32Array(p.length);
    for (let i = 0; i < p.length; i++) f[i] = p[i] / 32767 * d.q;
    g.setAttribute('position', new T.BufferAttribute(f, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(raw(d.n)), 3, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(raw(d.i)), 1)); return g;
  })());
  const soft = (c, o = {}) => new T.MeshPhysicalMaterial({ color: hex(c), roughness: .34, clearcoat: .9, clearcoatRoughness: .14, envMapIntensity: .85, ...o });
  const metal = (c, o = {}) => new T.MeshPhysicalMaterial({ color: hex(c), metalness: 1, roughness: .24, clearcoat: .5, clearcoatRoughness: .1, envMapIntensity: 1.25, ...o });
  const GOLD = hex('#FFC234'), DULL = hex('#A7A3B4'), PURPLE = hex(opt.color || '#5B3DD6'), TIRED = hex('#8C83B0');
  const M = {
    word: soft('#5B3DD6'), gold: metal('#FFC234'), stamp: metal('#A86400', { roughness: .32, metalness: .6 }), plate: metal('#FFCE4D', { metalness: .45, roughness: .36 }),
    spark: metal('#FFC93C', { metalness: .4, roughness: .3, emissive: hex('#FFB300'), emissiveIntensity: .28 }), star: metal('#FFC93C', { metalness: .55, roughness: .3 }),
    black: soft('#1B181D', { roughness: .5, clearcoat: .5 }), pink: soft('#F49AAE'), heart: soft('#FF5C82')
  };
  const mesh = (g, m, parent, x = 0, y = 0, z = 0, s = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.setScalar(s); parent.add(o); return o; };
  const ball = new T.SphereGeometry(1, 28, 20), group = p => { const g = new T.Group(); p.add(g); return g; };

  /* ---------- the word ---------- */
  const root = group(scene), word = group(root), R = .86, coinScale = .94, gap = .085;
  const letters = []; let x = 0, coinX = 0;
  for (const ch of ['b', 'A', 'n', 'u', 't', 'z']) {
    if (ch === 'A') { const r = R * coinScale; coinX = x + r - .02; x += 2 * r + gap - .04; continue; }
    const w = S[ch].w, W = w[1] - w[0], o = mesh(shape(ch), M.word, word); o.userData = { x: x + W / 2, i: letters.length, side: ch === 'b' ? -1 : 1 }; letters.push(o); x += W + (ch === 'u' ? gap * .7 : ch === 't' ? gap * 1.15 : gap);
  }
  const WIDTH = x - gap, midY = .72; for (const l of letters) l.userData.x -= WIDTH / 2; coinX -= WIDTH / 2; root.position.y = -midY;

  /* ---------- the coin ---------- */
  const coin = group(root), spin = group(coin), COINY = .64;
  {
    const P = [[0, .062], [.66, .062], [.685, .07], [.705, .1], [.73, .118], [.79, .118], [.83, .106], [.853, .075], [.86, .04]];
    const prof = [...P, ...P.slice().reverse().map(([r, z]) => [r, -z])].map(([r, z]) => new T.Vector2(r, z)).reverse();
    const g = new T.LatheGeometry(prof, 96); g.rotateX(PI / 2); mesh(g, M.gold, spin);
    const n = 84, reeds = new T.InstancedMesh(new T.CapsuleGeometry(.0165, .1, 3, 6), M.gold, n), m = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(PI / 2, 0, 0));
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; m.compose(new T.Vector3(Math.cos(a) * .851, Math.sin(a) * .851, 0), q, new T.Vector3(1, 1, 1)); reeds.setMatrixAt(i, m); }
    spin.add(reeds);
    for (const z of [.05, -.05]) mesh(ball, M.plate, spin, 0, 0, z).scale.set(.688, .688, .036);
    mesh(new T.TorusGeometry(.6, .013, 8, 72), M.stamp, spin, 0, 0, .068);
    const A = mesh(shape('A'), M.stamp, spin, 0, .02, .078, .98); A.scale.z = 1.6;
  }
  const ears = [-1, 1].map(s => {
    const e = group(spin); e.position.set(s * .5, .62, 0); const b = group(e); b.position.set(s * .06, .2, 0);
    const o = mesh(shape('ear'), M.black, b, 0, 0, 0, .9), i = mesh(shape('ear'), M.pink, b, 0, -.035, 0, .54); o.scale.x *= s; i.scale.x *= s; i.scale.z = 1.12; o.scale.z = .75; e.userData.s = s; return e;
  });

  /* ---------- Banutz, on the back of the coin ---------- */
  /* where the nose and eyes sit in each picture (0 to 1, from the bottom left) */
  const PIC = {
    nosy: { nose: [.503, .379], nw: .209, grow: .06, eyes: [.329, .531, .671, .53] }, intrigued: { nose: [.5, .413], nw: .22, eyes: [.34, .533, .655, .533] },
    grumpy: { nose: [.503, .377], nw: .184, eyes: [.328, .522, .672, .522] }, happy: { nose: [.503, .423], nw: .192 }, cheer: { nose: [.501, .509], nw: .19 },
    youcan: { nose: [.507, .383], nw: .188, eyes: [.333, .525, .67, .537] }, supportive: { nose: [.503, .379], nw: .187, eyes: [.328, .537, .67, .53] },
    stop: { nose: [.5, .453], nw: .204, eyes: [.34, .572, .66, .572] }, broke: { nose: [.502, .429], nw: .196, eyes: [.3425, .5675, .6575, .5675] }, sad: { nose: [.503, .46], nw: .193, eyes: [.328, .56, .674, .558] },
    bite: { nose: [.501, .49], nw: .202 }, treat: { nose: [.502, .483], nw: .198 }
  };
  const loader = new T.TextureLoader(), pics = {}, load = n => new Promise((ok, no) => loader.load((opt.path || '') + n + '.webp', t => { t.premultiplyAlpha = true; t.anisotropy = 8; pics[n] = t; ok(); }, undefined, no));
  /* the first face is enough to start; the others arrive after it, so a phone never waits for all of them */
  const first = opt.first || 'nosy', ready = Promise.all([first, 'blink'].map(load)).then(() => { fur.blinkMap.value = pics.blink; wear(st.mood, true); });
  const more = () => ready.then(() => Promise.all([...Object.keys(PIC), 'paw'].filter(n => !pics[n]).map(n => load(n).catch(() => {})))).then(() => { if (pics.paw) { paw.material.map = pics.paw; paw.material.needsUpdate = true; } });
  const fur = { map: { value: null }, old: { value: null }, mixed: { value: 1 }, grow: { value: .12 }, blinkMap: { value: null }, nose: { value: new T.Vector2(.5, .4) }, noseR: { value: new T.Vector2(.12, .09) }, eyes: { value: new T.Vector4(.33, .52, .67, .52) }, blink: { value: 0 }, sniff: { value: 0 }, jaw: { value: 0 }, dull: { value: 0 }, fade: { value: 1 }, lamp: { value: new T.Vector3(-.45, .6, .66).normalize() } };
  const face = group(spin); face.rotation.y = PI;
  const head = new T.Mesh(new T.PlaneGeometry(1, 1, 110, 110), new T.ShaderMaterial({
    uniforms: fur, transparent: true, premultipliedAlpha: true,
    vertexShader: `
      uniform vec2 nose, noseR; uniform float sniff, jaw, grow; varying vec2 u; varying vec3 n0, n1, eye; varying float onNose;
      float H(vec2 p) {
        vec2 q = (p - vec2(.505, .46)) / vec2(.43, .4), m = (p - nose + vec2(0., .06)) / vec2(.22, .15), k = (p - nose) / noseR;
        return .19 * pow(max(0., 1. - dot(q, q)), .62) + .07 * exp(-dot(m, m)) + (.13 + .05 * sniff) * exp(-pow(dot(k, k), 1.4));
      }
      void main() {
        u = uv; vec2 k = (uv - nose) / noseR; onNose = exp(-pow(dot(k, k), 2.)); float w = exp(-dot(k, k) * .7), e = .006;
        vec3 p = position; p.xy += (uv - nose) * w * (grow + sniff * .2); p.y += w * sniff * .012; p.y -= jaw * .035 * smoothstep(nose.y - .03, nose.y - .26, uv.y);
        p.z = H(uv); n0 = normalize(vec3(-(H(uv + vec2(e, 0.)) - H(uv - vec2(e, 0.))) / (2. * e), -(H(uv + vec2(0., e)) - H(uv - vec2(0., e))) / (2. * e), 1.6));
        n1 = normalize(normalMatrix * n0); vec4 v = modelViewMatrix * vec4(p, 1.); eye = -v.xyz; gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      uniform sampler2D map, old, blinkMap; uniform float mixed; uniform vec4 eyes; uniform float blink, dull, fade; uniform vec3 lamp; varying vec2 u; varying vec3 n0, n1, eye; varying float onNose;
      void lid(inout vec4 c, vec2 at, vec2 from) { vec2 d = (u - at) / vec2(.092, .082); float y = mix(1.3, -1.3, blink); c = mix(c, texture2D(blinkMap, u - at + from), (1. - smoothstep(.72, 1., length(d))) * smoothstep(y - .15, y + .15, d.y)); }
      void main() {
        vec4 c = texture2D(map, u); if (mixed < .99) c = mix(texture2D(old, u), c, mixed); if (blink > .01) { lid(c, eyes.xy, vec2(.328, .522)); lid(c, eyes.zw, vec2(.67, .522)); }
        if (c.a < .015) discard; vec3 n = normalize(n1);
        c.rgb *= 1. + .55 * (dot(n, lamp) - dot(normalize(n0), lamp));                      /* at rest the photo keeps its own light; turning it moves the light */
        c.rgb += c.a * onNose * .3 * pow(max(dot(reflect(-normalize(eye), n), lamp), 0.), 26.);   /* wet nose */
        c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))) * vec3(.97, .97, 1.04), dull * .5); gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a) * fade;
      }`
  }));
  head.scale.set(2.08, 2.08, 1.8); head.position.set(-.025, .11, .1); head.visible = false; face.add(head);
  /* put on a picture: at once while the coin is turned away, or as a quick cross-fade while we look */
  let worn = null, was = null, fadeT = 1;
  const wear = (m, now) => { if (!pics[m] || m === worn) return; was = now ? PIC[m] : PIC[worn] || PIC[m]; fur.old.value = now || !worn ? pics[m] : pics[worn]; worn = m; fur.map.value = pics[m]; fadeT = now ? 1 : 0; };
  const blend = dt => {
    if (!worn) return; fadeT = Math.min(1, fadeT + dt / .13); const k = fadeT * fadeT * (3 - 2 * fadeT), a = was, b = PIC[worn], g = p => p.grow === undefined ? .12 : p.grow; fur.mixed.value = k;
    fur.nose.value.set(lerp(a.nose[0], b.nose[0], k), lerp(a.nose[1], b.nose[1], k)); const w = lerp(a.nw, b.nw, k); fur.noseR.value.set(w * .56, w * .43); fur.grow.value = lerp(g(a), g(b), k); if (b.eyes) fur.eyes.value.set(...b.eyes);
  };

  /* ---------- things that appear around the coin ---------- */
  const heart = group(coin); mesh(shape('heart'), M.heart, heart, 0, 0, 0, .8);
  const small = [[-1.08, .82, .3], [1.16, 1.12, .24]].map(([x, y, s]) => { const g = group(coin); mesh(shape('heart'), M.heart, g, 0, 0, 0, s); g.userData = { x, y }; return g; });
  const stars = [[1.12, 1.02, .6], [-1.12, .9, .44], [1.36, 1.42, .3]].map(([x, y, s]) => { const g = group(coin); mesh(shape('star'), M.star, g, 0, 0, 0, s); g.userData = { x, y }; return g; });
  const N = 18, mini = new T.CylinderGeometry(.13, .13, .035, 26); mini.rotateX(PI / 2);
  const coins = new T.InstancedMesh(mini, M.spark, N); coins.frustumCulled = false; root.add(coins);
  const bits = Array.from({ length: N }, (_, i) => ({ a: i * 2.399, k: .6 + (i * 37 % 10) / 14, d: (i % 6) * .1 }));

  const paw = new T.Mesh(new T.PlaneGeometry(3.6, 3.6), new T.MeshBasicMaterial({ transparent: true, premultipliedAlpha: true, depthTest: false, toneMapped: false })), arm = group(root); paw.position.y = 1.5; paw.renderOrder = 6; arm.add(paw); arm.visible = false;
  const marks = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) { const x = 330 + i * 46 - Math.abs(i - 1.5) * 8, y = 40 + Math.abs(i - 1.5) * 26, L = 400 - Math.abs(i - 1.5) * 50; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 60 - 15, y + L * .5, x - 230, y + L); g.quadraticCurveTo(x - 60 + 13, y + L * .5 + 8, x, y); g.fill(); }
    const m = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, color: hex('#14143A') })); m.renderOrder = 5; root.add(m); m.visible = false; return m;
  })();
  const fish = mesh(shape('fish'), soft('#F0883A', { roughness: .5 }), root, 0, 0, 0, .9); fish.visible = false;

  /* ---------- soft shadows on the ground ---------- */
  const shadowMap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const shadow = w => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, color: hex('#2A1B66'), opacity: .3 })); m.rotation.x = -PI / 2; m.position.y = -.42; m.userData.w = w; root.add(m); return m; };
  const shadows = letters.map(l => shadow((S[Object.keys(S).find(k => shape(k) === l.geometry)].w[1]) * 1.5)), coinShadow = shadow(2.3);

  /* ---------- the eight feelings: what the face does ---------- */
  const REST = { love: 0, heart: 0, star: 0, dull: 0, flat: 0, face: 0 };
  const FACE = { nosy: {}, grumpy: {}, happy: {}, cheer: {}, youcan: { star: 1 }, supportive: { heart: 1 }, stop: {}, broke: { dull: 1, flat: 1 }, sad: {} };
  const JAW = { happy: t => .35 * beat(t, 1.5), cheer: t => .55 * (.5 + .5 * Math.sin(t * 17)), stop: t => .35 * Math.abs(Math.sin(t * 21)) * Math.exp(-(t % 2.4) * 2) };
  /* what Banutz does when you touch it. at = seconds since it began. pic = which picture, move = where the coin goes */
  const ACT = {
    pet: { long: 1, pic: () => 'happy', move: t => ({ s: .04, rz: .07 * sway(t, 1.6), z: .2 }), love: () => 1, jaw: () => .1 },
    bite: { long: 1.75, pic: t => t < .3 ? 'intrigued' : t < 1.2 ? 'bite' : 'nosy', move: t => t < .3 ? { z: -.5, sq: -.06, rx: -.08 } : t < .95 ? { z: 1.9, s: .12, y: .05 } : {}, jaw: t => t > .3 && t < 1.2 ? 1.5 * Math.abs(Math.sin((t - .3) * 15)) : 0, L: (i, s, t) => t > .32 && t < 1.2 ? { x: s * .2, rz: -s * .16, y: .08 * beat(t - i * .03, .3) } : {} },
    scratch: { long: 1.9, pic: t => t < .3 ? 'intrigued' : 'nosy', move: t => t < .3 ? { x: -.1, rz: .12, z: .2 } : t < .9 ? { x: .12, rz: -.16, z: .35 } : { z: .15 }, L: (i, s, t) => t > .36 && t < 1 && i > 0 ? { x: .16, rz: -.13 + .05 * Math.sin(t * 40 + i), y: .04 } : {} },
    treat: { long: 3.5, pic: t => t < .8 ? 'intrigued' : t < 1.02 ? 'bite' : t < 2.1 ? 'happy' : 'treat', move: t => t < .8 ? { ry: .3, rx: -.12, z: .2 } : t < 1.02 ? { z: .7, y: .12 } : t < 2.1 ? { y: .025 * Math.sin(t * 20) } : { rz: .06 * sway(t, 1.4), s: .03 }, love: t => t > 2 ? 1 : 0, jaw: t => t > 1.02 && t < 2.1 ? .6 * (.5 + .5 * Math.sin(t * 20)) : 0 }
  };
  /* what the whole logo does. t = seconds since the feeling began. c = coin, L(i, side) = each letter */
  const beat = (t, p, k = 1) => Math.max(0, Math.sin(t * 2 * PI / p)) ** k, sway = (t, p) => Math.sin(t * 2 * PI / p);
  const MOVE = {
    /* sniffs the n, then the b, then you */
    nosy: { c: t => { const k = t % 7; return k < 2.2 ? { x: .16, rz: -.13, ry: .42, z: .25 } : k < 4.3 ? { x: -.14, rz: .12, ry: -.42, z: .25 } : k < 6.4 ? { z: 1.05, rx: .07, s: .03 } : {}; }, L: (i, s, t) => { const k = t % 7; return i > 0 && k > .4 && k < 2.2 ? { x: .1 + .02 * i, rz: i === 1 ? -.07 + .025 * Math.sin(t * 19) : 0 } : i === 0 && k > 2.6 && k < 4.3 ? { x: -.12, rz: .1 + .025 * Math.sin(t * 19) } : {}; } },
    A: { c: t => ({ y: .02 * sway(t, 3.4), ry: .16 * sway(t, 4.6) }), L: () => ({}) },
    grumpy: { c: t => ({ s: .012 * sway(t, 3.2), ry: .2 * Math.sign(sway(t, 5)) * Math.min(1, Math.abs(sway(t, 5)) * 3), z: .15 }), L: (i, s, t) => ({ x: s * .02, y: .008 * sway(t - i * .1, 3.2) }) },
    happy: { c: t => ({ y: .24 * beat(t, 1.5), rz: .1 * sway(t, 1.5), sq: -.1 * beat(t + .75, 1.5, 6), z: .15 }), L: (i, s, t) => ({ y: .15 * beat(t - .1 - i * .1, 1.5), rz: -.05 * sway(t - i * .1, 1.5) }) },
    cheer: { c: t => ({ y: .42 * beat(t, 1.1), sq: -.14 * beat(t + .55, 1.1, 6), rz: .12 * sway(t, 2.2), z: .45 }), L: (i, s, t) => ({ y: .3 * beat(t - .06 - i * .07, 1.1), rz: .13 * sway(t - i * .16, 1.1), x: s * .06 }) },
    youcan: { c: t => ({ y: .1 + .16 * beat(t, 1.9), rz: -.12, z: .4, sq: -.08 * beat(t + .95, 1.9, 6) }), L: (i, s, t) => ({ rz: -.1 - .03 * sway(t - i * .08, 1.9), y: .06 * beat(t - .1 - i * .06, 1.9), x: .05 }) },
    supportive: { c: t => ({ rz: -.15 + .035 * sway(t, 3.4), x: .05, y: .02 * sway(t, 3.4), z: .15 }), L: (i, s, t) => ({ rz: i === 0 ? -.1 : i === 1 ? .09 : 0, x: i === 0 ? .09 : i === 1 ? -.05 : 0, y: .02 * sway(t - i * .15, 3.4) }) },
    stop: { c: t => ({ z: .95, x: .035 * Math.sin(t * 42) * Math.exp(-(t % 2.4) * 2.6), rz: .05 * Math.sin(t * 38) * Math.exp(-(t % 2.4) * 2.6), s: .06 }), L: (i, s, t) => ({ x: s * (.2 - .02 * i), rz: -s * .13, ry: s * .3 }) },
    sad: { c: t => ({ y: -.15, rz: .17 + .02 * sway(t, 4.6), rx: .1, s: -.03 }), L: (i, s, t) => ({ y: -.03 - .02 * i, rz: (i % 2 ? .035 : -.045), sy: -.04 + .008 * sway(t - i * .2, 4.6) }) },
    broke: { c: t => ({ y: -.12, rz: .13 * sway(t, 4.2), x: -.09 * sway(t, 4.2), s: -.04 }), L: (i, s, t) => ({ sy: -.2 + .015 * sway(t - i * .2, 4.2), rz: [.05, -.04, .03, -.09, .05][i] }) }
  };

  /* ---------- springs ---------- */
  const springs = new Map();
  const go = (k, target, dt, stiff = 130, damp = 15) => { let s = springs.get(k); if (!s) springs.set(k, s = { v: target, d: 0 }); s.d += ((target - s.v) * stiff - s.d * damp) * dt; s.v += s.d * dt; return s.v; };
  const st = { mood: 'nosy', act: null, at: 0, joy: 0, near: 0, pose: null, hold: false, side: 'A', turn: 0, t: 0, clock: 0, burst: 9, look: [0, 0] }, F = { ...REST }, tmp = new T.Object3D();

  function sub(dt) {
    const showFace = st.side === 'face', name = showFace ? st.mood : 'A', want = showFace ? { ...REST, ...FACE[st.mood], face: 1 } : { ...REST };
    st.t += dt; st.clock += dt; st.burst += dt;
    if (st.act && showFace) { st.at += dt; if (st.at > ACT[st.act].long) { st.act = null; opt.on && opt.on(null); } }
    const act = st.act && st.at > 0 ? ACT[st.act] : null, at = st.at, am = act ? act.move(at) : null; if (act && act.love) want.love = act.love(at); if (act) want.heart = 0;
    st.joy = Math.max(0, st.joy - dt * (st.act === 'pet' ? 0 : .1)); st.near = Math.max(0, st.near - dt * 1.4);
    for (const k in REST) F[k] = go('f' + k, want[k], dt, 95, 12);

    const P = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, sq: 0, ...(am || MOVE[name].c(st.t)) };
    const fast = st.act === 'bite', g = k => go('c' + k, P[k], dt, fast ? 420 : 170, fast ? 27 : 16), f = F.face;
    coin.position.set(coinX + g('x'), COINY + g('y') + .1 * f, g('z')); const s = coinScale * (1 + g('s') + .36 * f), q = g('sq'); coin.scale.set(s * (1 - q * .7), s * (1 + q), s); if (st.act === 'pet') coin.position.x += .007 * Math.sin(st.clock * 150);   /* purr */
    coin.rotation.set(g('rx') + go('lx', -st.look[1] * .24, dt, 60, 12) + f * .05 * sway(st.clock, 4.3), 0, g('rz'));
    spin.rotation.y = go('turn', st.turn, dt, 42, 8.2) + g('ry') + go('ly', st.look[0] * .42, dt, 60, 12) + f * .09 * sway(st.clock, 5.7);

    for (const l of letters) {
      const u = l.userData, p = { x: 0, y: 0, rz: 0, ry: 0, sy: 0, ...(act ? act.L ? act.L(u.i, u.side, at) : {} : MOVE[name].L(u.i, u.side, st.t)) }, h = k => go('l' + u.i + k, p[k], dt, 150 - u.i * 8, 13);
      l.position.set(u.x + h('x') + u.side * .3 * f, h('y'), 0); l.rotation.set(0, h('ry') + go('w', st.look[0] * .1, dt / 5, 60, 12), h('rz')); const y = 1 + h('sy'); l.scale.set(1 + (1 - y) * .25, y, 1 - F.flat * .45);
      const sh = shadows[u.i], up = Math.max(0, l.position.y); sh.position.x = l.position.x; sh.scale.set(sh.userData.w * (1 - up * .5), .62 * (1 - up * .5), 1); sh.material.opacity = .34 * (1 - up);
    }
    { const up = clamp(coin.position.y - COINY + .15, 0, 1); coinShadow.position.set(coin.position.x, -.42, coin.position.z * .6); coinShadow.scale.set(coinShadow.userData.w * (1 - up * .45) * (.45 + .55 * Math.abs(Math.cos(spin.rotation.y))), .8 * (1 - up * .4), 1); coinShadow.material.opacity = .4 * (1 - up * .7); }

    /* Banutz: a new feeling waits until the coin has its back to us; a touch cross-fades at once */
    const toUs = -Math.cos(spin.rotation.y), pic = st.pose || (act ? act.pic(at) : st.mood); if (toUs < .02) st.hold = false; if (st.still || toUs < .02) wear(pic, true); else if (!st.hold) wear(pic); blend(dt);
    head.visible = !!worn && toUs > .03; fur.fade.value = clamp((toUs - .03) * 5, 0, 1); fur.dull.value = clamp(F.dull, 0, 1);
    const sn = st.clock % 3.1, bl = st.clock % 4.3, k7 = st.t % 7, busy = !act && st.mood === 'nosy' && showFace && k7 > .5 && k7 < 6.2 && (k7 % 2.1) > .5, quick = Math.sin(st.clock * 13) ** 2;
    fur.sniff.value = st.still ? 0 : Math.max(busy ? quick : 0, st.near * quick * .9, !act && sn < .7 ? Math.sin(sn / .7 * PI * 3) ** 2 : 0);
    fur.blink.value = st.still || act || !PIC[worn || 'nosy'].eyes ? 0 : bl < .26 ? Math.sin(bl / .26 * PI) : 0; fur.jaw.value = st.still ? 0 : act ? act.jaw ? act.jaw(at) : 0 : JAW[st.mood] ? JAW[st.mood](st.t) : 0;
    /* paw, marks, treat */
    const sc = st.act === 'scratch' ? at : -1; arm.visible = !!pics.paw && sc > .12 && sc < 1.25; if (arm.visible) { const k = clamp((sc - .3) / .2, 0, 1), out = clamp((sc - .75) / .4, 0, 1); arm.position.set(coinX + 2.5 - k * .5 + out * .6, -1.75 - out * 2.6, 1.2); arm.rotation.z = lerp(-1.35, .5, k * k * (3 - 2 * k)); }
    marks.visible = sc > .38; if (marks.visible) { marks.position.set(coinX + 1.75, .55, 1.1); marks.material.opacity = Math.min(1, (sc - .38) * 12) * clamp((1.85 - sc) * 2, 0, 1); }
    const tr = st.act === 'treat' ? at : -1; fish.visible = tr > 0 && tr < .95; if (fish.visible) { const k = clamp(tr / .92, 0, 1); fish.position.set(lerp(coinX + 4.4, coinX + .1, k), lerp(.4, .42, k) + 5 * k * (1 - k), 1.5); fish.rotation.set(0, .5 * Math.sin(tr * 6), 1.2 - tr * 5); fish.scale.setScalar(.95 * clamp((1 - k) * 9, 0, 1)); }
    const back = clamp((.25 - toUs) * 2.5, .0001, 1);
    for (const e of ears) { e.scale.setScalar(back); e.visible = back > .01; e.rotation.z = -e.userData.s * .32 + (st.still ? 0 : e.userData.s * .16 * Math.max(0, Math.sin(st.clock * 1.7 + e.userData.s) - .93) * 10 * Math.sin(st.clock * 30)); }

    /* around the coin */
    const pulse = 1 + .1 * Math.max(0, Math.sin(st.t * 4.6)); heart.position.set(st.icon ? .66 : .8, -.6, .55); heart.rotation.z = .14; heart.scale.setScalar(small0(F.heart * pulse)); heart.visible = F.heart > .03;
    small.forEach((h, i) => { const k = st.still ? .35 : (st.clock * .5 + i * .5) % 1; h.position.set(h.userData.x * (st.icon ? .86 : 1) + .06 * Math.sin(k * 9), h.userData.y + k * .5, .1); const v = Math.max(F.heart, F.love * 1.25); h.scale.setScalar(small0(v * Math.min(1, k * 5) * Math.min(1, (1 - k) * 3))); h.visible = v > .03; });
    stars.forEach((o, i) => { const near = st.icon ? .86 : 1; o.position.set(o.userData.x * near * (.7 + .3 * F.star), o.userData.y * near + .04 * sway(st.t + i, 2.1), .2); o.rotation.set(0, .5 * sway(st.t + i * .7, 2.6), .2 * sway(st.t + i, 1.9)); o.scale.setScalar(small0(F.star * (1 + .1 * sway(st.t + i * .4, 1.2)))); o.visible = F.star > .03; });
    const cheer = showFace && st.mood === 'cheer', cyc = 2.2; coins.visible = cheer || st.burst < 1.8;
    if (coins.visible) bits.forEach((b, i) => { const t = st.still ? .3 + b.d * .9 : (st.burst % cyc) - b.d; const on = t > 0 && (cheer || st.burst < cyc) ? Math.min(1, t * 8) * clamp((1.7 - t) * 3, 0, 1) : 0; tmp.position.set(coinX + Math.cos(b.a) * b.k * 1.9 * t * (st.still ? .72 : 1), COINY + .4 + ((2.3 + b.k) * t - 2.7 * t * t) * (st.still ? .78 : 1), .1 + Math.sin(b.a) * b.k * .9 * t); tmp.rotation.set(t * 5 + i, t * 7 + i * 2, 0); tmp.scale.setScalar(small0(on)); tmp.updateMatrix(); coins.setMatrixAt(i, tmp.matrix); }); coins.instanceMatrix.needsUpdate = true;

    M.gold.color.copy(GOLD).lerp(DULL, clamp(F.dull, 0, 1)); M.gold.roughness = lerp(.24, .5, clamp(F.dull, 0, 1)); M.word.color.copy(PURPLE).lerp(TIRED, clamp(F.dull, 0, 1) * .75);
  }

  /* ---------- framing ---------- */
  let W = 0, H = 0;
  function frame(w, h, dpr, icon, up = .12) {
    gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; const half = Math.tan(cam.fov * PI / 360);
    const vw = icon ? icon : WIDTH * 1.19, vh = icon ? icon : 3.9, d = Math.max(vw / 2 / half / cam.aspect, vh / 2 / half);
    if (icon) { cam.position.set(coinX, COINY - midY + up, d); cam.lookAt(coinX, COINY - midY + up, 0); } else { cam.position.set(0, d * .11, d); cam.lookAt(0, .16, 0); }
    cam.updateProjectionMatrix();
  }
  const api = {
    ready, more,
    moods: Object.keys(FACE), state: st,
    size(w, h, dpr = 1) { W = w; H = h; api.dpr = dpr; frame(w, h, dpr); },
    /* change feeling: the coin makes a full turn, or half a turn if the A was showing */
    mood(m) { st.act = null; st.pose = null; st.hold = true; st.turn += st.side === 'A' ? PI : 2 * PI; st.side = 'face'; st.mood = m; st.t = 0; if (m === 'cheer') st.burst = -.35; },
    side(s) { st.act = null; st.pose = null; if (s !== st.side) { st.turn += PI; st.side = s; st.t = 0; } },
    look(x, y) { if (Math.abs(x - st.look[0]) + Math.abs(y - st.look[1]) > .01) st.near = 1; st.look = [x, y]; },
    /* touch: 'bite', 'scratch' or 'treat'. If the A is showing, the coin turns first */
    act(a) { const wait = st.side === 'A' ? .75 : 0; if (wait) api.mood(st.mood); st.act = a; st.at = -wait; if (a !== 'pet') st.joy = 0; opt.on && opt.on(a); },
    /* stroke the head. amount is 0 to 1; when it adds up to 1, Banutz has had enough and bites */
    pet(amount) { if (st.act && st.act !== 'pet') return; st.joy += amount; if (st.joy >= 1) return api.act('bite'); if (st.act !== 'pet') api.act('pet'); else st.at = Math.min(st.at, .1 + st.at % .4); },
    /* hold one picture without moving, for people who turned motion off */
    show(pic) { st.side = 'face'; st.turn = PI; springs.clear(); st.pose = pic; api.settle(); },
    /* where the head is on the canvas, in pixels: { x, y, r } */
    head() { const a = new T.Vector3(0, .08, .4).applyMatrix4(coin.matrixWorld).project(cam), b = new T.Vector3(1, .08, .4).applyMatrix4(coin.matrixWorld).project(cam); return { x: (a.x + 1) / 2 * W, y: (1 - a.y) / 2 * H, r: Math.hypot((b.x - a.x) * W, (b.y - a.y) * H) / 2 }; },
    step(dt) { for (let left = Math.min(dt, .1); left > 1e-5; left -= 1 / 120) sub(Math.min(left, 1 / 120)); },
    run(sec) { for (let t = 0; t < sec; t += 1 / 120) sub(1 / 120); },
    render() { gl.render(scene, cam); },
    /* jump straight to a resting pose: used for reduced motion and for still pictures */
    settle(at = .55) { st.still = true; for (let i = 0; i < 360; i++) { st.t = at; sub(1 / 120); } st.still = false; },
    /* a still picture as a PNG data URL. what: 'icon' (coin only) or 'word' */
    still({ mood = 'nosy', pic = null, side = 'face', what = 'icon', w = 512, h = 512, zoom = 2.4, up, at, act, hideCoin = false } = {}) {
      st.side = side; st.mood = mood; st.act = null; st.pose = pic; st.icon = what === 'icon'; st.turn = side === 'A' ? 0 : PI; st.clock = 0; st.look = [0, 0]; st.burst = 9; springs.clear(); api.settle(at); if (act) { st.act = act; st.at = .001; api.run(at); }
      word.visible = what !== 'icon'; shadows.concat(coinShadow).forEach(s => s.visible = what !== 'icon');
      const keep = [coin.position.x, coin.position.y, coin.position.z]; if (what === 'icon') { coin.position.set(coinX, COINY, 0); }
      coin.visible = !hideCoin; coinShadow.visible = coinShadow.visible && !hideCoin; if (hideCoin) shadows.forEach(s => s.visible = false);
      frame(w, h, 1, what === 'icon' ? zoom : 0, up); api.render(); const url = canvas.toDataURL('image/png');
      coin.position.set(...keep); word.visible = true; shadows.concat(coinShadow).forEach(s => s.visible = true); coin.visible = true; st.icon = false; st.pose = null; st.act = null; if (W) frame(W, H, api.dpr); return url;
    }
  };
  return api;
};
