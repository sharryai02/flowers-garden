// =========================================================
// THE ETERNAL GARDEN — Procedural Botanical Flower Library
// 9 Individually Modeled 3D Species with Custom Curved Petal
// Geometries, Procedural PBR-Style Canvas Textures, and
// Per-Petal Blooming & Wind Animation Metadata
// =========================================================

export const SPECIES_LIST = [
  {
    id: 'rose',
    name: 'Crimson Rose',
    latin: 'Rosa × hybrida',
    swatch: '#a61832',
    petalsInfo: '24 layered spiral petals',
    symbolism: 'Eternal devotion & mystery',
    bloomBehavior: 'Slow unfurling velvet spiral',
    origin: 'Temperate Asia & Europe',
    description: 'Deep oxblood-crimson velvet petals arranged in a tight Fibonacci spiral, catching ruby rim light and silver moonlight along their softly reflexed margins.'
  },
  {
    id: 'lily',
    name: 'Moonlit Lily',
    latin: 'Lilium orientalis',
    swatch: '#f2cad8',
    petalsInfo: '6 recurved tepals & stamens',
    symbolism: 'Grace, purity & renewal',
    bloomBehavior: 'Arches outward at dusk',
    origin: 'East Asia',
    description: 'Six graceful white-and-blush recurved petals speckled gently toward the throat, radiating golden pollen-laden anthers beneath the night sky.'
  },
  {
    id: 'tulip',
    name: 'Midnight Tulip',
    latin: 'Tulipa gesneriana',
    swatch: '#c83b56',
    petalsInfo: '6 sculpted cup petals',
    symbolism: 'Quiet passion & elegance',
    bloomBehavior: 'Furls at dusk, opens in warmth',
    origin: 'Central Asia',
    description: 'Silky, goblet-shaped petals blending from deep plum-burgundy at the base into luminous carmine-rose rims, framed by sleek glaucous leaves.'
  },
  {
    id: 'sunflower',
    name: 'Gilded Sunflower',
    latin: 'Helianthus annuus',
    swatch: '#eab338',
    petalsInfo: '26 golden rays & seed disk',
    symbolism: 'Warmth & golden endurance',
    bloomBehavior: 'Turns gently toward light',
    origin: 'North America',
    description: 'A richly textured Fibonacci seed center crowned by two staggered rings of radiant amber-gold petals glowing warmly against the dark foliage.'
  },
  {
    id: 'orchid',
    name: 'Velvet Orchid',
    latin: 'Phalaenopsis amabilis',
    swatch: '#c85aa0',
    petalsInfo: '5 bilateral petals & lip',
    symbolism: 'Rare beauty & enchantment',
    bloomBehavior: 'Long-lasting nocturnal poise',
    origin: 'Tropical Southeast Asia',
    description: 'Graceful arched stems carrying exotic bilateral blooms with pearlescent magenta-veined wings and an ornate crimson-gold ruffled labellum.'
  },
  {
    id: 'cherry',
    name: 'Cherry Blossom',
    latin: 'Prunus serrulata',
    swatch: '#f4bdd0',
    petalsInfo: 'Clustered 5-petal sakura',
    symbolism: 'Fleeting luminous beauty',
    bloomBehavior: 'Opens in delicate clusters',
    origin: 'Japan & East Asia',
    description: 'Dark mahogany twigs bearing clusters of five-petaled notched sakura blossoms whose delicate blush glows like lantern silk in the moonlight.'
  },
  {
    id: 'lavender',
    name: 'Night Lavender',
    latin: 'Lavandula angustifolia',
    swatch: '#8b6ad6',
    petalsInfo: 'Tiered violet floret spike',
    symbolism: 'Serenity & peaceful dreams',
    bloomBehavior: 'Ripples effortlessly in wind',
    origin: 'Mediterranean Basin',
    description: 'Slender silver-green stalks crowned with tiered whorls of aromatic royal-violet florets that catch the softest silver glint of midnight dew.'
  },
  {
    id: 'peony',
    name: 'Royal Peony',
    latin: 'Paeonia lactiflora',
    swatch: '#de6f8c',
    petalsInfo: '32+ ruffled tissue petals',
    symbolism: 'Opulence & timeless romance',
    bloomBehavior: 'Lush multi-stage unfurling',
    origin: 'East Asia',
    description: 'Abundant, ruffled blush-rose and cream petals layered in a dense romantic chalice around a softly gleaming crown of golden stamens.'
  },
  {
    id: 'jasmine',
    name: 'Star Jasmine',
    latin: 'Jasminum officinale',
    swatch: '#f6f1e6',
    petalsInfo: '5-pointed ivory star clusters',
    symbolism: 'Sweetness & night wonder',
    bloomBehavior: 'Releases fragrance after dark',
    origin: 'Himalayas & Persia',
    description: 'Slender emerald vines dotted with clusters of pure ivory star-shaped blossoms illuminated by warm amber throats and glistening leaves.'
  }
];

export const SPECIES_MAP = Object.fromEntries(SPECIES_LIST.map((s) => [s.id, s]));

// Cached resources so mobile memory stays lean
let _textures = null;
let _materials = null;
let _geometries = null;

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makePetalTexture(opts) {
  const {
    w = 128, h = 256,
    baseColor, midColor, tipColor,
    veinColor = 'rgba(255,255,255,0.12)',
    edgeGlow = null,
    speckles = false,
    stripe = false,
    velvet = false
  } = opts;

  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Vertical gradient from base (bottom) to tip (top)
  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, baseColor);
  grad.addColorStop(0.45, midColor);
  grad.addColorStop(1.0, tipColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle side shading for organic roundness
  const sideGrad = ctx.createLinearGradient(0, 0, w, 0);
  sideGrad.addColorStop(0.0, 'rgba(0,0,0,0.22)');
  sideGrad.addColorStop(0.2, 'rgba(0,0,0,0.0)');
  sideGrad.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  sideGrad.addColorStop(0.8, 'rgba(0,0,0,0.0)');
  sideGrad.addColorStop(1.0, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, w, h);

  // Fine botanical veins
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = 1.2;
  const cx = w * 0.5;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 2.2, h);
    ctx.quadraticCurveTo(
      cx + i * 6.5, h * 0.52,
      cx + i * 7.8, h * 0.04
    );
    ctx.stroke();
  }

  // Velvet micro-grain for dark roses & peonies
  if (velvet) {
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5
        ? 'rgba(255,190,200,0.035)'
        : 'rgba(10,0,4,0.07)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Lily speckles near throat
  if (speckles) {
    for (let i = 0; i < 55; i++) {
      const x = w * (0.28 + Math.random() * 0.44);
      const y = h * (0.58 + Math.random() * 0.34);
      ctx.fillStyle = 'rgba(110, 22, 48, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, 1.3 + Math.random() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Orchid tiger stripes
  if (stripe) {
    ctx.strokeStyle = 'rgba(112, 18, 72, 0.42)';
    ctx.lineWidth = 2.0;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 3, h);
      ctx.quadraticCurveTo(cx + i * 10, h * 0.55, cx + i * 12, h * 0.16);
      ctx.stroke();
    }
  }

  // Soft edge rim highlight
  if (edgeGlow) {
    const topGrad = ctx.createLinearGradient(0, h * 0.24, 0, 0);
    topGrad.addColorStop(0, 'rgba(255,255,255,0)');
    topGrad.addColorStop(1, edgeGlow);
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h * 0.25);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeSunflowerDiskTexture() {
  const size = 256;
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.5);
  grad.addColorStop(0.0, '#1e0f06');
  grad.addColorStop(0.55, '#3b1c0a');
  grad.addColorStop(0.82, '#693410');
  grad.addColorStop(1.0, '#b56e18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fibonacci phyllotaxis seeds
  const goldenAngle = 2.399963229728653;
  const count = 280;
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt(i / count) * (size * 0.46);
    const theta = i * goldenAngle;
    const x = cx + Math.cos(theta) * r;
    const y = cy + Math.sin(theta) * r;
    const dotR = 2.4 + (i / count) * 1.4;
    ctx.fillStyle = i > count * 0.72
      ? 'rgba(232, 168, 42, 0.78)'
      : 'rgba(130, 68, 22, 0.65)';
    ctx.beginPath();
    ctx.arc(x, y, dotR, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeLeafTexture() {
  const c = createCanvas(64, 128);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, '#0f2014');
  grad.addColorStop(0.55, '#1d3c23');
  grad.addColorStop(1, '#2f5732');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);

  // Central midrib
  ctx.strokeStyle = 'rgba(110, 155, 95, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 128);
  ctx.lineTo(32, 2);
  ctx.stroke();

  // Diagonal veins
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(95, 138, 82, 0.25)';
  for (let y = 20; y < 116; y += 16) {
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(6, y - 16);
    ctx.moveTo(32, y);
    ctx.lineTo(58, y - 16);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function initSharedAssets() {
  if (_materials) return;

  _textures = {
    roseDark: makePetalTexture({
      baseColor: '#1d0309', midColor: '#760c22', tipColor: '#b81d3a',
      veinColor: 'rgba(255,95,120,0.12)', edgeGlow: 'rgba(235,90,115,0.22)', velvet: true
    }),
    roseDeep: makePetalTexture({
      baseColor: '#140206', midColor: '#560818', tipColor: '#981430',
      veinColor: 'rgba(220,70,95,0.1)', velvet: true
    }),
    lilyWhite: makePetalTexture({
      baseColor: '#98a67c', midColor: '#f2ece8', tipColor: '#fffdfb',
      veinColor: 'rgba(180,155,165,0.2)', speckles: true
    }),
    lilyPink: makePetalTexture({
      baseColor: '#a63e64', midColor: '#e99eb9', tipColor: '#fcebf1',
      veinColor: 'rgba(195,70,115,0.26)', speckles: true
    }),
    tulip: makePetalTexture({
      baseColor: '#3a0a22', midColor: '#a41e42', tipColor: '#e26a7e',
      veinColor: 'rgba(255,175,185,0.16)', edgeGlow: 'rgba(255,210,195,0.2)'
    }),
    sunflower: makePetalTexture({
      baseColor: '#a45208', midColor: '#e4a31e', tipColor: '#ffdb58',
      veinColor: 'rgba(150,75,0,0.24)'
    }),
    sunflowerDisk: makeSunflowerDiskTexture(),
    orchidPetal: makePetalTexture({
      baseColor: '#8d2f6e', midColor: '#df9bc7', tipColor: '#fdf1f7',
      veinColor: 'rgba(160,55,125,0.22)', stripe: true
    }),
    orchidLip: makePetalTexture({
      baseColor: '#480a2e', midColor: '#a61c5c', tipColor: '#f0b84e',
      veinColor: 'rgba(255,215,125,0.32)', velvet: true
    }),
    cherry: makePetalTexture({
      baseColor: '#d9789c', midColor: '#f6cad9', tipColor: '#fff6f9',
      veinColor: 'rgba(210,95,135,0.24)'
    }),
    lavender: makePetalTexture({
      baseColor: '#38216c', midColor: '#7350b8', tipColor: '#b79de8',
      veinColor: 'rgba(220,200,255,0.16)'
    }),
    peony: makePetalTexture({
      baseColor: '#8e2846', midColor: '#de7898', tipColor: '#fae0e8',
      veinColor: 'rgba(255,220,230,0.2)', velvet: true
    }),
    jasmine: makePetalTexture({
      baseColor: '#e6c86a', midColor: '#f8f4ea', tipColor: '#ffffff',
      veinColor: 'rgba(225,215,190,0.22)'
    }),
    leaf: makeLeafTexture()
  };

  const makePetalMat = (map, opts = {}) =>
    new THREE.MeshStandardMaterial({
      map,
      side: THREE.DoubleSide,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.62,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.04,
      emissive: opts.emissive !== undefined ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.0
    });

  _materials = {
    roseInner: makePetalMat(_textures.roseDeep, { roughness: 0.78, emissive: '#2a020a', emissiveIntensity: 0.25 }),
    roseOuter: makePetalMat(_textures.roseDark, { roughness: 0.72, emissive: '#380410', emissiveIntensity: 0.22 }),
    lilyWhite: makePetalMat(_textures.lilyWhite, { roughness: 0.48, emissive: '#2a2428', emissiveIntensity: 0.22 }),
    lilyPink: makePetalMat(_textures.lilyPink, { roughness: 0.48, emissive: '#2d1220', emissiveIntensity: 0.24 }),
    tulip: makePetalMat(_textures.tulip, { roughness: 0.46, emissive: '#260812', emissiveIntensity: 0.2 }),
    sunflower: makePetalMat(_textures.sunflower, { roughness: 0.55, emissive: '#3b2402', emissiveIntensity: 0.25 }),
    sunflowerDisk: new THREE.MeshStandardMaterial({
      map: _textures.sunflowerDisk, roughness: 0.92, metalness: 0.02, emissive: '#140802', emissiveIntensity: 0.15
    }),
    orchidPetal: makePetalMat(_textures.orchidPetal, { roughness: 0.42, emissive: '#280f24', emissiveIntensity: 0.26 }),
    orchidLip: makePetalMat(_textures.orchidLip, { roughness: 0.58, emissive: '#300618', emissiveIntensity: 0.3 }),
    cherry: makePetalMat(_textures.cherry, { roughness: 0.52, emissive: '#301420', emissiveIntensity: 0.28 }),
    lavender: makePetalMat(_textures.lavender, { roughness: 0.68, emissive: '#1c1038', emissiveIntensity: 0.26 }),
    peony: makePetalMat(_textures.peony, { roughness: 0.7, emissive: '#2b0d18', emissiveIntensity: 0.25 }),
    jasmine: makePetalMat(_textures.jasmine, { roughness: 0.44, emissive: '#2d291f', emissiveIntensity: 0.3 }),
    stem: new THREE.MeshStandardMaterial({ color: '#1b361f', roughness: 0.78, metalness: 0.02 }),
    stemDark: new THREE.MeshStandardMaterial({ color: '#2b1815', roughness: 0.88, metalness: 0.02 }),
    twig: new THREE.MeshStandardMaterial({ color: '#33201b', roughness: 0.9, metalness: 0.02 }),
    leaf: new THREE.MeshStandardMaterial({
      map: _textures.leaf, side: THREE.DoubleSide, roughness: 0.64, metalness: 0.03
    }),
    stamen: new THREE.MeshStandardMaterial({ color: '#e2d7b4', roughness: 0.5 }),
    anther: new THREE.MeshStandardMaterial({
      color: '#e6a528', roughness: 0.6, emissive: '#8c5a08', emissiveIntensity: 0.45
    }),
    goldCenter: new THREE.MeshStandardMaterial({
      color: '#f0b93d', roughness: 0.55, emissive: '#754e08', emissiveIntensity: 0.45
    }),
    sepal: new THREE.MeshStandardMaterial({ color: '#1c3e20', side: THREE.DoubleSide, roughness: 0.72 })
  };

  // Pre-build reusable custom curved petal BufferGeometries
  _geometries = {
    rosePetal: createPetalGeo({ w: 0.24, h: 0.28, segX: 6, segY: 8, cup: 0.09, arch: 0.07, reflex: 0.06, tipShape: 'round' }),
    roseOuterPetal: createPetalGeo({ w: 0.3, h: 0.32, segX: 6, segY: 8, cup: 0.1, arch: 0.09, reflex: 0.11, tipShape: 'round' }),
    lilyPetal: createPetalGeo({ w: 0.22, h: 0.56, segX: 5, segY: 10, cup: 0.06, arch: 0.16, reflex: 0.22, tipShape: 'point' }),
    tulipPetal: createPetalGeo({ w: 0.26, h: 0.48, segX: 6, segY: 9, cup: 0.14, arch: -0.04, reflex: 0.0, tipShape: 'cup' }),
    sunflowerPetal: createPetalGeo({ w: 0.13, h: 0.42, segX: 4, segY: 7, cup: 0.025, arch: 0.05, reflex: 0.03, tipShape: 'point' }),
    orchidWing: createPetalGeo({ w: 0.28, h: 0.26, segX: 6, segY: 7, cup: 0.04, arch: 0.04, reflex: 0.03, tipShape: 'round' }),
    orchidLip: createPetalGeo({ w: 0.18, h: 0.22, segX: 6, segY: 7, cup: 0.08, arch: 0.12, reflex: 0.05, tipShape: 'ruffle', ruffle: 0.025 }),
    cherryPetal: createPetalGeo({ w: 0.15, h: 0.17, segX: 5, segY: 6, cup: 0.035, arch: 0.02, reflex: 0.015, tipShape: 'notch' }),
    peonyPetal: createPetalGeo({ w: 0.28, h: 0.3, segX: 6, segY: 7, cup: 0.085, arch: 0.04, reflex: 0.04, tipShape: 'ruffle', ruffle: 0.028 }),
    jasminePetal: createPetalGeo({ w: 0.075, h: 0.14, segX: 3, segY: 5, cup: 0.015, arch: 0.02, reflex: 0.01, tipShape: 'point' }),
    leaf: createPetalGeo({ w: 0.22, h: 0.46, segX: 4, segY: 7, cup: 0.04, arch: 0.14, reflex: 0.05, tipShape: 'point' }),
    longLeaf: createPetalGeo({ w: 0.16, h: 0.72, segX: 4, segY: 8, cup: 0.05, arch: 0.18, reflex: 0.06, tipShape: 'point' }),
    sepal: createPetalGeo({ w: 0.08, h: 0.22, segX: 3, segY: 5, cup: 0.02, arch: 0.09, reflex: 0.06, tipShape: 'point' })
  };
}

/**
 * Generates an organic curved botanical petal BufferGeometry anchored at its base (y = 0)
 */
function createPetalGeo(opts) {
  const {
    w = 0.2, h = 0.3, segX = 5, segY = 7,
    cup = 0.05, arch = 0.06, reflex = 0.0,
    tipShape = 'round', ruffle = 0.0
  } = opts;

  const geo = new THREE.PlaneGeometry(w, h, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) + h * 0.5; // shift base to y = 0
    const v = Math.max(0, Math.min(1, y / h)); // 0 base -> 1 tip
    const u = x / (w * 0.5); // -1 left -> 1 right

    // Width profile envelope
    let widthFactor = 1.0;
    if (tipShape === 'point') {
      widthFactor = Math.sin(Math.pow(v, 0.72) * Math.PI) * 1.08;
      widthFactor = Math.max(0.08 * (1 - v), widthFactor);
    } else if (tipShape === 'cup') {
      widthFactor = 0.32 + Math.sin(v * Math.PI * 0.88) * 0.82;
      if (v > 0.85) widthFactor *= 1.0 - (v - 0.85) * 2.2;
    } else if (tipShape === 'notch') {
      widthFactor = 0.25 + Math.sin(v * Math.PI * 0.92) * 0.86;
      if (v > 0.86 && Math.abs(u) < 0.38) {
        y -= (1.0 - Math.abs(u) / 0.38) * h * 0.16 * ((v - 0.86) / 0.14);
      }
    } else if (tipShape === 'ruffle') {
      widthFactor = 0.26 + Math.sin(v * Math.PI * 0.92) * 0.92;
    } else {
      // round rose petal
      widthFactor = 0.26 + Math.sin(Math.pow(v, 0.65) * Math.PI) * 0.9;
    }

    x *= Math.max(0.1, widthFactor);

    // Transverse cup + longitudinal arch + tip reflex
    let z = (u * u) * cup * Math.sin(v * Math.PI * 0.92);
    z += Math.sin(v * Math.PI * 0.78) * arch;
    if (v > 0.55) {
      const rv = (v - 0.55) / 0.45;
      z -= rv * rv * reflex;
    }

    // Subtle organic ruffle at upper margin
    if (ruffle > 0 && v > 0.45) {
      z += Math.sin(u * Math.PI * 2.8) * ruffle * ((v - 0.45) / 0.55);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

function addStemAndLeaves(root, height, leafCount, opts = {}) {
  const { radius = 0.028, dark = false, longLeaves = false, bend = 0.08 } = opts;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bend * 0.6, height * 0.45, bend * 0.3),
    new THREE.Vector3(bend * 0.2, height, 0)
  ]);
  const stemGeo = new THREE.TubeGeometry(curve, 8, radius, 6, false);
  const stem = new THREE.Mesh(stemGeo, dark ? _materials.stemDark : _materials.stem);
  stem.castShadow = true;
  root.add(stem);

  const leaves = [];
  const leafGeo = longLeaves ? _geometries.longLeaf : _geometries.leaf;
  for (let i = 0; i < leafCount; i++) {
    const t = longLeaves ? (0.06 + i * 0.14) : (0.28 + (i / Math.max(1, leafCount)) * 0.42);
    const p = curve.getPoint(Math.min(0.92, t));
    const leaf = new THREE.Mesh(leafGeo, _materials.leaf);
    leaf.position.copy(p);
    const yaw = (i * 2.2) + Math.random() * 0.4;
    const baseTilt = longLeaves ? 0.42 : 0.92;
    leaf.rotation.set(baseTilt, yaw, 0);
    const s = longLeaves ? (0.85 + Math.random() * 0.25) : (0.72 + Math.random() * 0.32);
    leaf.scale.set(s, s, s);
    leaf.castShadow = true;
    root.add(leaf);
    leaves.push({ mesh: leaf, baseRotX: baseTilt, baseRotY: yaw, phase: Math.random() * Math.PI * 2 });
  }

  return { top: curve.getPoint(1), leaves };
}

/**
 * 1. CRIMSON ROSE — Fibonacci spiral velvet petals
 */
function buildRose(petalRecords) {
  const root = new THREE.Group();
  const h = 1.05 + Math.random() * 0.35;
  const { top, leaves } = addStemAndLeaves(root, h, 3, { radius: 0.026, dark: true, bend: (Math.random() - 0.5) * 0.14 });

  const head = new THREE.Group();
  head.position.copy(top);
  root.add(head);

  // Sepals beneath calyx
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sep = new THREE.Mesh(_geometries.sepal, _materials.sepal);
    sep.rotation.order = 'YXZ';
    sep.rotation.y = a;
    sep.rotation.x = 1.95;
    sep.position.set(Math.sin(a) * 0.03, 0.02, Math.cos(a) * 0.03);
    head.add(sep);
  }

  // Fibonacci spiral of 22 overlapping petals
  const count = 22;
  const goldenAngle = 2.399963229728653;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = i * goldenAngle;
    const ringRadius = 0.015 + t * 0.085;
    const mat = i < 10 ? _materials.roseInner : _materials.roseOuter;
    const geo = i < 10 ? _geometries.rosePetal : _geometries.roseOuterPetal;

    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.position.set(Math.sin(angle) * ringRadius, t * -0.02 + 0.03, Math.cos(angle) * ringRadius);

    const mesh = new THREE.Mesh(geo, mat);
    const s = 0.52 + t * 0.88;
    mesh.scale.set(s, s * (0.88 + t * 0.25), s);
    mesh.castShadow = true;
    pivot.add(mesh);

    const closedX = 0.12 + t * 0.34;
    const openX = 0.28 + t * 1.18;
    pivot.rotation.x = openX;
    head.add(pivot);
    petalRecords.push({ pivot, closedX, openX, phase: i * 0.25 });
  }

  // Tiny warm dark-gold center
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), _materials.goldCenter);
  center.position.y = 0.06;
  head.add(center);

  return { root, head, leaves, height: h };
}

/**
 * 2. WHITE & PINK LILY — 6 elegant recurved tepals + stamens & pollen
 */
function buildLily(petalRecords) {
  const root = new THREE.Group();
  const h = 1.18 + Math.random() * 0.35;
  const isPink = Math.random() > 0.42;
  const mat = isPink ? _materials.lilyPink : _materials.lilyWhite;
  const { top, leaves } = addStemAndLeaves(root, h, 4, { radius: 0.024, longLeaves: true, bend: (Math.random() - 0.5) * 0.15 });

  const head = new THREE.Group();
  head.position.copy(top);
  head.rotation.z = (Math.random() - 0.5) * 0.4;
  head.rotation.x = 0.22 + (Math.random() - 0.5) * 0.25;
  root.add(head);

  // 2 alternating whorls of 3 recurved tepals
  for (let i = 0; i < 6; i++) {
    const inner = i % 2 === 0;
    const angle = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.position.y = inner ? 0.015 : 0;

    const mesh = new THREE.Mesh(_geometries.lilyPetal, mat);
    mesh.scale.set(inner ? 0.92 : 1.08, inner ? 0.96 : 1.06, 1.0);
    mesh.castShadow = true;
    pivot.add(mesh);

    const closedX = 0.16;
    const openX = inner ? 0.95 : 1.16;
    pivot.rotation.x = openX;
    head.add(pivot);
    petalRecords.push({ pivot, closedX, openX, phase: i * 0.4 });
  }

  // 6 long radiating stamens with glowing amber anthers
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    const st = new THREE.Group();
    st.rotation.y = a;
    st.rotation.x = 0.28;
    const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.34, 5), _materials.stamen);
    fil.position.y = 0.17;
    st.add(fil);
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.055, 0.018), _materials.anther);
    ant.position.y = 0.34;
    ant.rotation.z = 0.7;
    st.add(ant);
    head.add(st);
  }

  return { root, head, leaves, height: h };
}

/**
 * 3. TULIP — sculpted cup-shaped petals
 */
function buildTulip(petalRecords) {
  const root = new THREE.Group();
  const h = 0.92 + Math.random() * 0.28;
  const { top, leaves } = addStemAndLeaves(root, h, 2, { radius: 0.024, longLeaves: true, bend: (Math.random() - 0.5) * 0.1 });

  const head = new THREE.Group();
  head.position.copy(top);
  root.add(head);

  for (let i = 0; i < 6; i++) {
    const inner = i < 3;
    const angle = (i % 3) * ((Math.PI * 2) / 3) + (inner ? 0 : Math.PI / 3);
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.position.set(Math.sin(angle) * (inner ? 0.032 : 0.048), 0, Math.cos(angle) * (inner ? 0.032 : 0.048));

    const mesh = new THREE.Mesh(_geometries.tulipPetal, _materials.tulip);
    mesh.scale.set(inner ? 0.92 : 1.0, inner ? 0.95 : 1.0, 1.0);
    mesh.castShadow = true;
    pivot.add(mesh);

    const closedX = 0.04;
    const openX = inner ? 0.16 : 0.28;
    pivot.rotation.x = openX;
    head.add(pivot);
    petalRecords.push({ pivot, closedX, openX, phase: i * 0.5 });
  }

  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.18, 6), _materials.goldCenter);
  center.position.y = 0.11;
  head.add(center);

  return { root, head, leaves, height: h };
}

/**
 * 4. SUNFLOWER — textured Fibonacci seed center & 26 golden rays
 */
function buildSunflower(petalRecords) {
  const root = new THREE.Group();
  const h = 1.48 + Math.random() * 0.42;
  const { top, leaves } = addStemAndLeaves(root, h, 3, { radius: 0.038, bend: (Math.random() - 0.5) * 0.12 });

  const head = new THREE.Group();
  head.position.copy(top);
  head.rotation.x = 0.52;
  head.rotation.y = (Math.random() - 0.5) * 0.7;
  root.add(head);

  // Textured seed disk
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.075, 18), _materials.sunflowerDisk);
  disk.rotation.x = Math.PI * 0.5;
  disk.castShadow = true;
  head.add(disk);

  // Back green calyx ring
  const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.06, 0.09, 12), _materials.sepal);
  calyx.rotation.x = -Math.PI * 0.5;
  calyx.position.z = -0.05;
  head.add(calyx);

  // Two staggered rings of golden ray petals
  const count = 24;
  for (let i = 0; i < count; i++) {
    const outer = i % 2 === 0;
    const angle = (i / count) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(angle) * 0.23, Math.sin(angle) * 0.23, outer ? -0.015 : 0.01);
    pivot.rotation.z = angle - Math.PI * 0.5;

    const mesh = new THREE.Mesh(_geometries.sunflowerPetal, _materials.sunflower);
    mesh.scale.set(outer ? 1.05 : 0.92, outer ? 1.08 : 0.9, 1.0);
    mesh.castShadow = true;
    pivot.add(mesh);

    const closedX = 1.05;
    const openX = outer ? 0.18 : 0.08;
    pivot.rotation.x = openX;
    head.add(pivot);
    petalRecords.push({ pivot, closedX, openX, phase: i * 0.2 });
  }

  return { root, head, leaves, height: h };
}

/**
 * 5. ORCHID — distinctive bilateral exotic moth orchid
 */
function buildOrchid(petalRecords) {
  const root = new THREE.Group();
  const h = 1.05 + Math.random() * 0.28;
  const { top, leaves } = addStemAndLeaves(root, h, 2, { radius: 0.018, longLeaves: false, bend: 0.22 });

  const head = new THREE.Group();
  head.position.copy(top);
  root.add(head);

  // 2 blossoms on arching tip
  for (let b = 0; b < 2; b++) {
    const bloom = new THREE.Group();
    bloom.position.set(b * 0.12 - 0.05, -b * 0.18, b * 0.08);
    bloom.rotation.x = 0.25;
    bloom.scale.setScalar(b === 0 ? 1.0 : 0.84);
    head.add(bloom);

    // 3 back sepals
    const sepalAngles = [0, 2.25, -2.25];
    sepalAngles.forEach((ang, idx) => {
      const p = new THREE.Group();
      p.rotation.z = ang;
      const m = new THREE.Mesh(_geometries.orchidWing, _materials.orchidPetal);
      m.scale.set(0.68, 1.05, 1.0);
      p.add(m);
      p.rotation.x = 0.18;
      bloom.add(p);
      petalRecords.push({ pivot: p, closedX: 0.72, openX: 0.18, phase: idx * 0.5 });
    });

    // 2 wide lateral wings
    [-1.42, 1.42].forEach((ang, idx) => {
      const p = new THREE.Group();
      p.rotation.z = ang;
      const m = new THREE.Mesh(_geometries.orchidWing, _materials.orchidPetal);
      m.scale.set(1.18, 1.12, 1.0);
      m.position.z = 0.015;
      p.add(m);
      p.rotation.x = 0.08;
      bloom.add(p);
      petalRecords.push({ pivot: p, closedX: 0.85, openX: 0.08, phase: idx * 0.6 + 1 });
    });

    // Ornate ruffled labellum (lip)
    const lip = new THREE.Mesh(_geometries.orchidLip, _materials.orchidLip);
    lip.position.set(0, -0.02, 0.04);
    lip.rotation.x = 1.95;
    bloom.add(lip);

    // Golden column dot
    const col = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), _materials.goldCenter);
    col.position.set(0, 0.02, 0.05);
    bloom.add(col);
  }

  return { root, head, leaves, height: h };
}

/**
 * 6. CHERRY BLOSSOM — clustered 5-petal sakura blossoms on dark twig
 */
function buildCherry(petalRecords) {
  const root = new THREE.Group();
  const h = 1.25 + Math.random() * 0.45;
  const { top, leaves } = addStemAndLeaves(root, h, 2, { radius: 0.022, dark: true, bend: (Math.random() - 0.5) * 0.25 });

  const head = new THREE.Group();
  head.position.copy(top);
  root.add(head);

  const offsets = [
    [0, 0.05, 0],
    [0.18, -0.02, 0.09],
    [-0.17, 0.01, -0.08],
    [0.08, 0.14, -0.11],
    [-0.09, -0.11, 0.13]
  ];

  offsets.forEach(([ox, oy, oz], bi) => {
    const cluster = new THREE.Group();
    cluster.position.set(ox, oy, oz);
    cluster.rotation.set((Math.random() - 0.5) * 0.6, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.5);
    const sc = 0.78 + Math.random() * 0.34;
    cluster.scale.setScalar(sc);
    head.add(cluster);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Group();
      p.rotation.y = a;
      const m = new THREE.Mesh(_geometries.cherryPetal, _materials.cherry);
      p.add(m);
      const openX = 1.05;
      p.rotation.x = openX;
      cluster.add(p);
      petalRecords.push({ pivot: p, closedX: 0.25, openX, phase: bi * 0.5 + i * 0.2 });
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), _materials.goldCenter);
    core.position.y = 0.02;
    cluster.add(core);
  });

  return { root, head, leaves, height: h };
}

/**
 * 7. LAVENDER — tiered whorls of royal-violet florets forming a spike
 */
function buildLavender(petalRecords) {
  const root = new THREE.Group();
  const h = 1.02 + Math.random() * 0.35;
  const { top, leaves } = addStemAndLeaves(root, h, 3, { radius: 0.014, longLeaves: true, bend: (Math.random() - 0.5) * 0.12 });

  const head = new THREE.Group();
  head.position.set(top.x, top.y - 0.38, top.z);
  root.add(head);

  const budGeo = new THREE.ConeGeometry(0.036, 0.095, 5);
  const tiers = 7;
  for (let t = 0; t < tiers; t++) {
    const ty = t * 0.068;
    const count = t === tiers - 1 ? 2 : 5;
    const r = 0.042 * (1 - t * 0.08);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + t * 0.65;
      const p = new THREE.Group();
      p.position.set(Math.sin(a) * r, ty, Math.cos(a) * r);
      p.rotation.y = a;
      const m = new THREE.Mesh(budGeo, _materials.lavender);
      m.position.y = 0.035;
      p.add(m);
      const openX = 0.52;
      p.rotation.x = openX;
      head.add(p);
      petalRecords.push({ pivot: p, closedX: 0.25, openX, phase: t * 0.3 + i * 0.2 });
    }
  }

  return { root, head, leaves, height: h };
}

/**
 * 8. PEONY — lush opulent chalice of 28+ ruffled petals
 */
function buildPeony(petalRecords) {
  const root = new THREE.Group();
  const h = 1.0 + Math.random() * 0.3;
  const { top, leaves } = addStemAndLeaves(root, h, 3, { radius: 0.028, bend: (Math.random() - 0.5) * 0.12 });

  const head = new THREE.Group();
  head.position.copy(top);
  root.add(head);

  const count = 28;
  const goldenAngle = 2.399963229728653;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = i * goldenAngle;
    const r = 0.02 + t * 0.095;
    const p = new THREE.Group();
    p.rotation.y = angle;
    p.position.set(Math.sin(angle) * r, 0.04 - t * 0.03, Math.cos(angle) * r);

    const m = new THREE.Mesh(_geometries.peonyPetal, _materials.peony);
    const s = 0.55 + t * 0.85;
    m.scale.set(s, s * 0.95, s);
    m.castShadow = true;
    p.add(m);

    const closedX = 0.12 + t * 0.3;
    const openX = 0.24 + t * 1.15;
    p.rotation.x = openX;
    head.add(p);
    petalRecords.push({ pivot: p, closedX, openX, phase: i * 0.22 });
  }

  const center = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 6), _materials.goldCenter);
  center.position.y = 0.08;
  head.add(center);

  return { root, head, leaves, height: h };
}

/**
 * 9. JASMINE — star-shaped ivory 5-petal blossom clusters
 */
function buildJasmine(petalRecords) {
  const root = new THREE.Group();
  const h = 0.86 + Math.random() * 0.28;
  const { top, leaves } = addStemAndLeaves(root, h, 4, { radius: 0.014, bend: (Math.random() - 0.5) * 0.2 });

  const head = new THREE.Group();
  head.position.copy(top);
  root.add(head);

  const starPositions = [
    [0, 0.04, 0],
    [0.14, -0.02, 0.07],
    [-0.13, 0.01, -0.06],
    [0.06, -0.09, -0.1]
  ];

  starPositions.forEach(([ox, oy, oz], si) => {
    const star = new THREE.Group();
    star.position.set(ox, oy, oz);
    star.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.5);
    head.add(star);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Group();
      p.rotation.y = a;
      const m = new THREE.Mesh(_geometries.jasminePetal, _materials.jasmine);
      p.add(m);
      const openX = 1.28;
      p.rotation.x = openX;
      star.add(p);
      petalRecords.push({ pivot: p, closedX: 0.22, openX, phase: si * 0.4 + i * 0.25 });
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), _materials.goldCenter);
    core.position.y = 0.018;
    star.add(core);
  });

  return { root, head, leaves, height: h };
}

/**
 * Factory: creates a complete animated 3D flower entity for any of the 9 species
 */
export function createFlower(speciesId, opts = {}) {
  initSharedAssets();
  const petalRecords = [];
  let built;

  switch (speciesId) {
    case 'rose': built = buildRose(petalRecords); break;
    case 'lily': built = buildLily(petalRecords); break;
    case 'tulip': built = buildTulip(petalRecords); break;
    case 'sunflower': built = buildSunflower(petalRecords); break;
    case 'orchid': built = buildOrchid(petalRecords); break;
    case 'cherry': built = buildCherry(petalRecords); break;
    case 'lavender': built = buildLavender(petalRecords); break;
    case 'peony': built = buildPeony(petalRecords); break;
    case 'jasmine': built = buildJasmine(petalRecords); break;
    default: built = buildRose(petalRecords); speciesId = 'rose';
  }

  const initialBloom = opts.initialBloom !== undefined ? opts.initialBloom : (0.55 + Math.random() * 0.45);
  const initialGrowth = opts.initialGrowth !== undefined ? opts.initialGrowth : 1.0;

  built.root.userData = {
    isFlower: true,
    speciesId,
    flowerIndex: -1
  };
  built.root.traverse((child) => {
    if (child.isMesh) {
      child.userData.isFlowerMesh = true;
    }
  });

  return {
    speciesId,
    root: built.root,
    head: built.head,
    leaves: built.leaves,
    petals: petalRecords,
    height: built.height,
    phase: Math.random() * Math.PI * 2,
    swaySpeed: 0.75 + Math.random() * 0.45,
    swayAmp: 0.045 + Math.random() * 0.035,
    bloom: initialBloom,
    targetBloom: opts.targetBloom !== undefined ? opts.targetBloom : 1.0,
    growth: initialGrowth,
    targetGrowth: 1.0,
    baseScale: opts.scale !== undefined ? opts.scale : (0.86 + Math.random() * 0.34),
    baseRotY: Math.random() * Math.PI * 2
  };
}
