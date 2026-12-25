// =========================================================
// THE ETERNAL GARDEN — Main Three.js WebGL Engine
// Photorealistic Midnight Botanical Garden
// Mobile-first, adaptive quality, full touch & desktop support
// =========================================================

import { SPECIES_LIST, SPECIES_MAP, createFlower } from './flowers.js';
import { GardenAudio } from './audio.js';

const QUALITY_PRESETS = {
  low: { pixelRatio: 1.0, shadows: false, grassCount: 650, initialFlowers: 46, fireflies: 28, pollen: 70, petals: 18 },
  medium: { pixelRatio: 1.5, shadows: true, grassCount: 1500, initialFlowers: 74, fireflies: 52, pollen: 130, petals: 32 },
  high: { pixelRatio: 2.0, shadows: true, grassCount: 2600, initialFlowers: 102, fireflies: 80, pollen: 200, petals: 46 }
};

class EternalGardenApp {
  constructor() {
    this.canvas = document.getElementById('garden-canvas');
    this.audio = new GardenAudio();

    // Detect sensible default quality for Android/mobile
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768;
    this.qualityKey = isMobile ? 'medium' : 'high';

    this.selectedSpecies = 'rose';
    this.autoAnimate = true;
    this.exploreMode = false;
    this.inspectedFlower = null;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // Entities
    this.flowers = [];
    this.flowerRoots = [];
    this.ripples = [];
    this.grassMesh = null;
    this.grassData = [];
    this.mistSprites = [];
    this.fireflyPoints = null;
    this.fireflyMeta = [];
    this.pollenPoints = null;
    this.pollenMeta = [];
    this.fallingPetals = [];

    // Camera orbit state
    this.orbit = {
      target: new THREE.Vector3(0, 0.85, 0),
      currentTarget: new THREE.Vector3(0, 0.85, 0),
      radius: 9.2,
      targetRadius: 9.2,
      theta: 0.35,
      targetTheta: 0.35,
      phi: 1.18,
      targetPhi: 1.18,
      minRadius: 2.4,
      maxRadius: 22.0
    };

    // Free explore state
    this.explorePos = new THREE.Vector3(0, 1.85, 8.6);
    this.exploreYaw = 0.0;
    this.explorePitch = -0.14;
    this.keys = {};
    this.joystickVec = { x: 0, y: 0 };

    // Pointer / Touch tracking
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.activeTouches = new Map();
    this.lastPinchDist = 0;

    // Animation loop handle
    this.rafId = null;
    this.toastTimer = null;

    this._initScene();
    this._initSkyAndMoon();
    this._initLighting();
    this._initGroundAndPath();
    this._initDistantTrees();
    this._initAtmosphere();
    this._initHighlightRing();
    this._rebuildFlora();
    this._initUI();
    this._bindEvents();

    // Hide loading curtain smoothly once scene renders first frame
    this._animate();
    setTimeout(() => {
      const loader = document.getElementById('loading-screen');
      if (loader) loader.classList.add('done');
    }, 320);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#050308');
    this.scene.fog = new THREE.FogExp2('#08040c', 0.036);

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 140);
    this.camera.position.set(3.2, 3.6, 8.8);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.shadowMap.enabled = QUALITY_PRESETS[this.qualityKey].shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY_PRESETS[this.qualityKey].pixelRatio));
  }

  _makeGlowTexture(innerColor, midColor, outerColor = 'rgba(0,0,0,0)') {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, innerColor);
    g.addColorStop(0.32, midColor);
    g.addColorStop(1.0, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  _initSkyAndMoon() {
    // Deep nocturnal sky dome with subtle burgundy horizon glow
    const skyGeo = new THREE.SphereGeometry(95, 32, 20);
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#020208');
    g.addColorStop(0.45, '#070514');
    g.addColorStop(0.76, '#140819');
    g.addColorStop(0.92, '#240b18');
    g.addColorStop(1.0, '#060308');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    const skyTex = new THREE.CanvasTexture(c);
    skyTex.encoding = THREE.sRGBEncoding;
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    this.scene.add(sky);

    // Star-filled sky
    const starCount = 1100;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 68 + Math.random() * 22;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.12 + Math.random() * 0.88); // above horizon
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = Math.random();
      const col = new THREE.Color(
        tint < 0.25 ? '#ffe7c4' : (tint < 0.55 ? '#dce7ff' : '#ffffff')
      );
      const bright = 0.55 + Math.random() * 0.45;
      starColors[i * 3] = col.r * bright;
      starColors[i * 3 + 1] = col.g * bright;
      starColors[i * 3 + 2] = col.b * bright;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      fog: false,
      depthWrite: false
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);

    // Luminous Moon with volumetric halo sprites
    const moonPos = new THREE.Vector3(-18, 22, -48);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(3.6, 28, 24),
      new THREE.MeshBasicMaterial({ color: '#f5efe6', fog: false })
    );
    moon.position.copy(moonPos);
    this.scene.add(moon);

    const haloTex = this._makeGlowTexture('rgba(235,230,255,0.58)', 'rgba(130,145,210,0.18)');
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    }));
    halo.position.copy(moonPos);
    halo.scale.set(22, 22, 1);
    this.scene.add(halo);

    // Subtle ruby atmospheric glow behind distant horizon
    const rubyTex = this._makeGlowTexture('rgba(165,24,52,0.28)', 'rgba(95,12,32,0.1)');
    const rubyHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: rubyTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    }));
    rubyHalo.position.set(16, 4.5, -42);
    rubyHalo.scale.set(52, 24, 1);
    this.scene.add(rubyHalo);
  }

  _initLighting() {
    // Cool night sky / deep crimson earth bounce
    const hemi = new THREE.HemisphereLight('#5c6fa6', '#2c0b16', 0.62);
    this.scene.add(hemi);

    // Primary Moonlight Directional
    this.moonLight = new THREE.DirectionalLight('#d8e2ff', 1.45);
    this.moonLight.position.set(-14, 18, -16);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.width = 1024;
    this.moonLight.shadow.mapSize.height = 1024;
    this.moonLight.shadow.camera.near = 2;
    this.moonLight.shadow.camera.far = 55;
    const d = 16;
    this.moonLight.shadow.camera.left = -d;
    this.moonLight.shadow.camera.right = d;
    this.moonLight.shadow.camera.top = d;
    this.moonLight.shadow.camera.bottom = -d;
    this.moonLight.shadow.bias = -0.0008;
    this.scene.add(this.moonLight);

    // Subtle ruby-crimson atmospheric rim light
    this.rubyLight = new THREE.DirectionalLight('#9e1b36', 0.68);
    this.rubyLight.position.set(14, 5, 12);
    this.scene.add(this.rubyLight);

    // Front soft moonlight fill so flower centers and velvet textures stay readable
    const fillLight = new THREE.DirectionalLight('#9ab2e8', 0.42);
    fillLight.position.set(4, 9, 14);
    this.scene.add(fillLight);

    // Warm golden ambient hero lights drifting gently over central beds
    this.goldLight1 = new THREE.PointLight('#f5c068', 1.25, 14, 1.8);
    this.goldLight1.position.set(-2.5, 2.4, 2.2);
    this.scene.add(this.goldLight1);

    this.goldLight2 = new THREE.PointLight('#d9385a', 0.9, 13, 1.8);
    this.goldLight2.position.set(3.4, 1.9, -2.5);
    this.scene.add(this.goldLight2);
  }

  _terrainHeight(x, z) {
    const r = Math.hypot(x, z);
    const edgeLift = Math.max(0, (r - 12) * 0.09);
    return (
      Math.sin(x * 0.14) * Math.cos(z * 0.13) * 0.34 +
      Math.sin(x * 0.31 + z * 0.27) * 0.11 +
      edgeLift
    );
  }

  _initGroundAndPath() {
    // Rich dark midnight moss & soil canvas texture
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#090b08';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 1 + Math.random() * 3.5;
      const pick = Math.random();
      ctx.fillStyle = pick < 0.55
        ? 'rgba(18, 34, 18, 0.38)'
        : (pick < 0.85 ? 'rgba(28, 22, 16, 0.32)' : 'rgba(54, 22, 28, 0.22)');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const groundTex = new THREE.CanvasTexture(c);
    groundTex.wrapS = THREE.RepeatWrapping;
    groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(16, 16);
    groundTex.encoding = THREE.sRGBEncoding;

    const geo = new THREE.PlaneGeometry(110, 110, 72, 72);
    geo.rotateX(-Math.PI * 0.5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this._terrainHeight(x, z));
    }
    geo.computeVertexNormals();

    this.ground = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: groundTex,
        roughness: 0.96,
        metalness: 0.02
      })
    );
    this.ground.receiveShadow = true;
    this.ground.name = 'garden-ground';
    this.scene.add(this.ground);

    // Winding moonlit stone stepping path meandering across the garden
    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#2d2830',
      roughness: 0.72,
      metalness: 0.08
    });
    const stoneGeo = new THREE.CylinderGeometry(0.46, 0.52, 0.07, 9);
    for (let i = -18; i <= 18; i++) {
      const z = i * 1.18;
      const x = Math.sin(z * 0.22) * 2.15;
      const y = this._terrainHeight(x, z);
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(x + (Math.random() - 0.5) * 0.16, y + 0.02, z);
      stone.scale.set(0.75 + Math.random() * 0.5, 1, 0.65 + Math.random() * 0.42);
      stone.rotation.y = Math.random() * Math.PI * 2;
      stone.receiveShadow = true;
      this.scene.add(stone);
    }
  }

  _initDistantTrees() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#140c0c', roughness: 0.95 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#0c1610', roughness: 0.95 });

    const treeCount = 26;
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      const dist = 20 + Math.random() * 20;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const y = this._terrainHeight(x, z);

      const tree = new THREE.Group();
      tree.position.set(x, y, z);

      if (i % 2 === 0) {
        // Tall slender cypress silhouette
        const h = 7.5 + Math.random() * 5.0;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15 + Math.random() * 0.45, h, 8), canopyMat);
        cone.position.y = h * 0.5 + 0.8;
        tree.add(cone);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.0, 6), trunkMat);
        trunk.position.y = 0.9;
        tree.add(trunk);
      } else {
        // Wide enchanted weeping silhouette
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 4.5, 7), trunkMat);
        trunk.position.y = 2.2;
        tree.add(trunk);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + Math.random() * 1.1, 1), canopyMat);
        crown.scale.set(1.25, 0.82, 1.25);
        crown.position.y = 5.2 + Math.random() * 0.8;
        tree.add(crown);
      }
      this.scene.add(tree);
    }
  }

  _initAtmosphere() {
    // Low drifting ground mist sprites
    const mistTex = this._makeGlowTexture('rgba(160,130,175,0.16)', 'rgba(95,62,108,0.06)');
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mistTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.34
      });
      const sp = new THREE.Sprite(mat);
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 18;
      const bx = Math.cos(a) * r;
      const bz = Math.sin(a) * r;
      sp.position.set(bx, this._terrainHeight(bx, bz) + 0.55 + Math.random() * 0.5, bz);
      const s = 6.5 + Math.random() * 7.5;
      sp.scale.set(s, s * 0.38, 1);
      sp.userData = { baseX: bx, baseZ: bz, speed: 0.12 + Math.random() * 0.18, phase: Math.random() * Math.PI * 2 };
      this.scene.add(sp);
      this.mistSprites.push(sp);
    }

    // Detached drifting crimson & sakura petals
    const petalGeo = new THREE.PlaneGeometry(0.11, 0.14, 2, 2);
    const pPos = petalGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const y = pPos.getY(i);
      pPos.setZ(i, (x * x) * 1.8 + Math.sin(y * 12) * 0.015);
    }
    petalGeo.computeVertexNormals();
    this._driftingPetalGeo = petalGeo;
    this._driftingPetalMats = [
      new THREE.MeshBasicMaterial({ color: '#b31b38', side: THREE.DoubleSide, transparent: true, opacity: 0.88 }),
      new THREE.MeshBasicMaterial({ color: '#f2b8cb', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    ];
  }

  _initHighlightRing() {
    const ringGeo = new THREE.RingGeometry(0.45, 0.54, 36);
    ringGeo.rotateX(-Math.PI * 0.5);
    this.highlightRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: '#f2d99b',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.highlightRing.visible = false;
    this.scene.add(this.highlightRing);
  }

  _clearFlora() {
    this.flowers.forEach((f) => this.scene.remove(f.root));
    this.flowers = [];
    this.flowerRoots = [];
    this.inspectedFlower = null;
    this.highlightRing.visible = false;

    if (this.grassMesh) {
      this.scene.remove(this.grassMesh);
      this.grassMesh.geometry.dispose();
      this.grassMesh.material.dispose();
      this.grassMesh = null;
      this.grassData = [];
    }

    if (this.fireflyPoints) {
      this.scene.remove(this.fireflyPoints);
      this.fireflyPoints.geometry.dispose();
      this.fireflyPoints = null;
      this.fireflyMeta = [];
    }

    if (this.pollenPoints) {
      this.scene.remove(this.pollenPoints);
      this.pollenPoints.geometry.dispose();
      this.pollenPoints = null;
      this.pollenMeta = [];
    }

    this.fallingPetals.forEach((p) => this.scene.remove(p.mesh));
    this.fallingPetals = [];
  }

  _isOnPath(x, z) {
    const pathX = Math.sin(z * 0.22) * 2.15;
    return Math.abs(x - pathX) < 1.05;
  }

  _rebuildFlora() {
    this._clearFlora();
    const preset = QUALITY_PRESETS[this.qualityKey];

    // 1. Instanced swaying grass field
    const bladeGeo = new THREE.ConeGeometry(0.032, 0.58, 3);
    bladeGeo.translate(0, 0.29, 0);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: '#1b361e',
      roughness: 0.85,
      metalness: 0.02
    });
    this.grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, preset.grassCount);
    this.grassMesh.receiveShadow = false;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    let placed = 0;
    let attempts = 0;
    while (placed < preset.grassCount && attempts < preset.grassCount * 4) {
      attempts++;
      const r = Math.sqrt(Math.random()) * 21.5;
      const a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (this._isOnPath(x, z)) continue;

      const y = this._terrainHeight(x, z);
      const scaleY = 0.55 + Math.random() * 0.95;
      const rotY = Math.random() * Math.PI * 2;
      dummy.position.set(x, y, z);
      dummy.rotation.set((Math.random() - 0.5) * 0.24, rotY, (Math.random() - 0.5) * 0.24);
      dummy.scale.set(0.8 + Math.random() * 0.6, scaleY, 0.8 + Math.random() * 0.6);
      dummy.updateMatrix();
      this.grassMesh.setMatrixAt(placed, dummy.matrix);

      // Natural chlorophyll / nocturnal emerald variation
      col.setHSL(0.32 + (Math.random() - 0.5) * 0.06, 0.42, 0.12 + Math.random() * 0.09);
      this.grassMesh.setColorAt(placed, col);

      this.grassData.push({ x, y, z, scaleY, rotY, phase: Math.random() * Math.PI * 2 });
      placed++;
    }
    this.grassMesh.count = placed;
    this.grassMesh.instanceMatrix.needsUpdate = true;
    if (this.grassMesh.instanceColor) this.grassMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.grassMesh);

    // 2. Curated focal ring so ALL 9 species shine right around the viewer on frame 1
    const heroPlacements = [
      { id: 'rose', x: -1.8, z: 2.3, scale: 1.25 },
      { id: 'rose', x: -2.4, z: 1.5, scale: 1.08 },
      { id: 'lily', x: 2.0, z: 2.1, scale: 1.2 },
      { id: 'tulip', x: -2.6, z: -0.2, scale: 1.15 },
      { id: 'sunflower', x: 3.1, z: -1.6, scale: 1.18 },
      { id: 'orchid', x: 1.7, z: 0.4, scale: 1.22 },
      { id: 'cherry', x: -3.2, z: -2.2, scale: 1.25 },
      { id: 'lavender', x: 2.6, z: 3.4, scale: 1.15 },
      { id: 'peony', x: -1.5, z: -1.5, scale: 1.28 },
      { id: 'jasmine', x: 1.6, z: -2.3, scale: 1.18 }
    ];
    heroPlacements.forEach((h) => {
      this._spawnFlower(h.id, h.x, h.z, { scale: h.scale, initialBloom: 0.92, initialGrowth: 1.0 });
    });

    // 3. Organic clustered wildflower population
    const speciesIds = SPECIES_LIST.map((s) => s.id);
    const remaining = Math.max(0, preset.initialFlowers - heroPlacements.length);
    for (let i = 0; i < remaining; i++) {
      let x = 0, z = 0, ok = false;
      for (let t = 0; t < 16; t++) {
        const r = 2.0 + Math.sqrt(Math.random()) * 14.5;
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * r;
        z = Math.sin(a) * r;
        if (!this._isOnPath(x, z)) { ok = true; break; }
      }
      if (!ok) continue;

      // Bias slightly toward crimson roses for the luxury dark fantasy signature
      const sp = Math.random() < 0.24 ? 'rose' : speciesIds[Math.floor(Math.random() * speciesIds.length)];
      this._spawnFlower(sp, x, z, {
        initialBloom: 0.45 + Math.random() * 0.55,
        initialGrowth: 0.85 + Math.random() * 0.15
      });
    }

    // 4. Fireflies
    const ffPos = new Float32Array(preset.fireflies * 3);
    for (let i = 0; i < preset.fireflies; i++) {
      const r = 1.5 + Math.random() * 14.5;
      const a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = this._terrainHeight(x, z) + 0.6 + Math.random() * 2.8;
      ffPos[i * 3] = x; ffPos[i * 3 + 1] = y; ffPos[i * 3 + 2] = z;
      this.fireflyMeta.push({ bx: x, by: y, bz: z, speed: 0.4 + Math.random() * 0.65, phase: Math.random() * Math.PI * 2 });
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const ffTex = this._makeGlowTexture('rgba(255,244,175,1)', 'rgba(245,190,65,0.45)');
    this.fireflyPoints = new THREE.Points(ffGeo, new THREE.PointsMaterial({
      size: 0.34,
      map: ffTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    this.scene.add(this.fireflyPoints);

    // 5. Floating luminous golden pollen
    const polPos = new Float32Array(preset.pollen * 3);
    for (let i = 0; i < preset.pollen; i++) {
      const r = Math.random() * 14.0;
      const a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = this._terrainHeight(x, z) + 0.4 + Math.random() * 3.4;
      polPos[i * 3] = x; polPos[i * 3 + 1] = y; polPos[i * 3 + 2] = z;
      this.pollenMeta.push({ speed: 0.14 + Math.random() * 0.22, phase: Math.random() * Math.PI * 2 });
    }
    const polGeo = new THREE.BufferGeometry();
    polGeo.setAttribute('position', new THREE.BufferAttribute(polPos, 3));
    this.pollenPoints = new THREE.Points(polGeo, new THREE.PointsMaterial({
      size: 0.085,
      color: '#ffe5a8',
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    this.scene.add(this.pollenPoints);

    // 6. Falling detached petals
    for (let i = 0; i < preset.petals; i++) {
      const mat = this._driftingPetalMats[i % this._driftingPetalMats.length];
      const mesh = new THREE.Mesh(this._driftingPetalGeo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 18,
        Math.random() * 7 + 0.5,
        (Math.random() - 0.5) * 18
      );
      mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.scene.add(mesh);
      this.fallingPetals.push({
        mesh,
        fallSpeed: 0.22 + Math.random() * 0.24,
        driftSpeed: 0.3 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }

    this._updateFlowerCount();
  }

  _spawnFlower(speciesId, x, z, opts = {}) {
    const entity = createFlower(speciesId, opts);
    const y = this._terrainHeight(x, z);
    entity.root.position.set(x, y, z);
    entity.root.rotation.y = entity.baseRotY;
    entity.root.scale.setScalar(entity.baseScale * entity.growth);
    entity.root.userData.flowerIndex = this.flowers.length;
    entity.root.traverse((c) => {
      if (c.isMesh) c.userData.flowerIndex = entity.root.userData.flowerIndex;
    });

    this.scene.add(entity.root);
    this.flowers.push(entity);
    this.flowerRoots.push(entity.root);
    return entity;
  }

  _spawnRipple(x, z, colorHex = '#f2d99b') {
    const geo = new THREE.RingGeometry(0.12, 0.22, 32);
    geo.rotateX(-Math.PI * 0.5);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, this._terrainHeight(x, z) + 0.06, z);
    this.scene.add(mesh);
    this.ripples.push({ mesh, age: 0, maxAge: 1.05 });
  }

  _updateFlowerCount() {
    const el = document.getElementById('flower-count');
    if (el) el.textContent = `${this.flowers.length} blooms`;
  }

  _showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('visible'), 2300);
  }

  _openInspector(flower) {
    this.inspectedFlower = flower;
    const sp = SPECIES_MAP[flower.speciesId] || SPECIES_LIST[0];

    const card = document.getElementById('inspector-card');
    if (!card) return;
    document.getElementById('insp-name').textContent = sp.name;
    document.getElementById('insp-latin').textContent = sp.latin;
    document.getElementById('insp-desc').textContent = sp.description;
    document.getElementById('insp-petals').textContent = sp.petalsInfo;
    document.getElementById('insp-symbol').textContent = sp.symbolism;
    document.getElementById('insp-bloom').textContent = sp.bloomBehavior;
    document.getElementById('insp-origin').textContent = sp.origin;

    const sw = document.getElementById('insp-swatch');
    if (sw) {
      sw.style.backgroundColor = sp.swatch;
      sw.style.color = sp.swatch;
    }

    card.classList.add('open');

    this.highlightRing.position.set(flower.root.position.x, flower.root.position.y + 0.08, flower.root.position.z);
    this.highlightRing.visible = true;

    // Gently focus camera slightly toward the inspected flower in orbit mode
    if (!this.exploreMode) {
      this.orbit.target.set(flower.root.position.x, flower.root.position.y + flower.height * 0.72, flower.root.position.z);
      this.orbit.targetRadius = Math.min(this.orbit.targetRadius, 4.4);
    }

    this.audio.playChime(3, 0.08);
  }

  _closeInspector() {
    this.inspectedFlower = null;
    this.highlightRing.visible = false;
    const card = document.getElementById('inspector-card');
    if (card) card.classList.remove('open');
  }

  _bloomAll() {
    this.flowers.forEach((f) => {
      f.bloom = Math.min(f.bloom, 0.16);
      f.targetBloom = 1.0;
      f.targetGrowth = 1.0;
    });
    this.audio.playBloomSweep();
    this._showToast('Every blossom unfurls beneath the moonlight');
  }

  _resetCamera() {
    if (this.exploreMode) {
      this.explorePos.set(0, 1.85, 8.6);
      this.exploreYaw = 0;
      this.explorePitch = -0.14;
    } else {
      this.orbit.target.set(0, 0.85, 0);
      this.orbit.targetRadius = 9.2;
      this.orbit.targetTheta = 0.35;
      this.orbit.targetPhi = 1.18;
    }
    this._closeInspector();
    this._showToast('Camera returned to garden overlook');
  }

  _initUI() {
    // Build 9 species selector buttons dynamically
    const bar = document.getElementById('species-bar');
    if (bar) {
      bar.innerHTML = '';
      SPECIES_LIST.forEach((sp) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'species-btn' + (sp.id === this.selectedSpecies ? ' active' : '');
        btn.dataset.species = sp.id;
        btn.innerHTML = `<span class="species-dot" style="background:${sp.swatch};color:${sp.swatch};"></span><span>${sp.name}</span>`;
        btn.addEventListener('click', () => {
          this.selectedSpecies = sp.id;
          bar.querySelectorAll('.species-btn').forEach((b) => b.classList.toggle('active', b.dataset.species === sp.id));
          this._showToast(`Selected ${sp.name} — tap ground to plant`);
          this.audio.playChime(0, 0.06);
        });
        bar.appendChild(btn);
      });
    }

    // Quality dropdown sync
    const qSel = document.getElementById('quality-select');
    if (qSel) {
      qSel.value = this.qualityKey;
      qSel.addEventListener('change', (e) => {
        this.qualityKey = e.target.value;
        const preset = QUALITY_PRESETS[this.qualityKey];
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio));
        this.renderer.shadowMap.enabled = preset.shadows;
        this._rebuildFlora();
        this._showToast(`Quality set to ${this.qualityKey.charAt(0).toUpperCase() + this.qualityKey.slice(1)}`);
      });
    }

    // Action buttons
    document.getElementById('btn-bloom-all')?.addEventListener('click', () => this._bloomAll());
    document.getElementById('btn-reset-cam')?.addEventListener('click', () => this._resetCamera());
    document.getElementById('btn-reset-garden')?.addEventListener('click', () => {
      this._rebuildFlora();
      this.audio.playBloomSweep();
      this._showToast('Garden renewed with fresh midnight blooms');
    });

    const autoBtn = document.getElementById('btn-auto-anim');
    autoBtn?.addEventListener('click', () => {
      this.autoAnimate = !this.autoAnimate;
      autoBtn.classList.toggle('active', this.autoAnimate);
      this._showToast(this.autoAnimate ? 'Infinite breeze resumed' : 'Animation paused');
    });

    const audioBtn = document.getElementById('btn-audio');
    const enterBanner = document.getElementById('enter-banner');
    const syncAudioUI = (on) => {
      if (audioBtn) {
        audioBtn.classList.toggle('active', on);
        audioBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        const label = audioBtn.querySelector('.audio-label');
        if (label) label.textContent = on ? 'Sound On' : 'Sound Off';
      }
      if (on && enterBanner) enterBanner.classList.add('hidden');
    };

    audioBtn?.addEventListener('click', () => {
      const isOn = this.audio.toggle();
      syncAudioUI(isOn);
      this._showToast(isOn ? 'Nocturnal ambience awakened' : 'Sound muted');
    });

    enterBanner?.addEventListener('click', () => {
      const isOn = this.audio.enable();
      syncAudioUI(isOn);
      this.audio.playBloomSweep();
      enterBanner.classList.add('hidden');
    });

    const exploreBtn = document.getElementById('btn-explore');
    const joyPad = document.getElementById('joystick-pad');
    exploreBtn?.addEventListener('click', () => {
      this.exploreMode = !this.exploreMode;
      exploreBtn.classList.toggle('active', this.exploreMode);
      if (joyPad) joyPad.classList.toggle('visible', this.exploreMode);
      if (this.exploreMode) {
        this.explorePos.copy(this.camera.position);
        this.explorePos.y = Math.max(1.5, this._terrainHeight(this.explorePos.x, this.explorePos.z) + 1.55);
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        this.exploreYaw = Math.atan2(-dir.x, -dir.z);
        this.explorePitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
        this._showToast('Free Explore — drag to look, joystick / WASD to walk');
      } else {
        this._showToast('Orbit Mode — drag to rotate, pinch to zoom');
      }
    });

    // Inspector actions
    document.getElementById('btn-close-inspector')?.addEventListener('click', () => this._closeInspector());
    document.getElementById('insp-bloom-btn')?.addEventListener('click', () => {
      if (this.inspectedFlower) {
        this.inspectedFlower.bloom = 0.1;
        this.inspectedFlower.targetBloom = 1.0;
        this.audio.playBloomSweep();
      }
    });
    document.getElementById('insp-plant-btn')?.addEventListener('click', () => {
      if (this.inspectedFlower) {
        this.selectedSpecies = this.inspectedFlower.speciesId;
        document.querySelectorAll('.species-btn').forEach((b) =>
          b.classList.toggle('active', b.dataset.species === this.selectedSpecies)
        );
        this._showToast(`Tap anywhere on the ground to plant ${SPECIES_MAP[this.selectedSpecies].name}`);
      }
    });

    // Collapse dock toggle
    const dock = document.getElementById('bottom-dock');
    const dockToggle = document.getElementById('btn-toggle-ui');
    dockToggle?.addEventListener('click', () => {
      if (!dock) return;
      const collapsed = dock.classList.toggle('collapsed');
      dockToggle.classList.toggle('active', collapsed);
    });

    // Virtual Joystick Touch/Pointer Handling
    this._bindJoystick();
  }

  _bindJoystick() {
    const pad = document.getElementById('joystick-pad');
    const knob = document.getElementById('joystick-knob');
    if (!pad || !knob) return;

    let active = false;
    const maxR = 30;

    const update = (clientX, clientY) => {
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joystickVec.x = dx / maxR;
      this.joystickVec.y = dy / maxR;
    };

    const end = () => {
      active = false;
      knob.style.transform = 'translate(0px, 0px)';
      this.joystickVec.x = 0;
      this.joystickVec.y = 0;
    };

    pad.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      active = true;
      pad.setPointerCapture(e.pointerId);
      update(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', (e) => {
      if (!active) return;
      e.stopPropagation();
      update(e.clientX, e.clientY);
    });
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Multi-touch pinch zoom + single-finger/mouse drag & tap
    const canvas = this.canvas;

    canvas.addEventListener('pointerdown', (e) => {
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activeTouches.size === 1) {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStart.x = e.clientX;
        this.dragStart.y = e.clientY;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;
      } else if (this.activeTouches.size === 2) {
        this.isDragging = false;
        const pts = Array.from(this.activeTouches.values());
        this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.activeTouches.has(e.pointerId)) return;
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activeTouches.size === 2 && !this.exploreMode) {
        const pts = Array.from(this.activeTouches.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const delta = this.lastPinchDist - dist;
        this.orbit.targetRadius = Math.max(
          this.orbit.minRadius,
          Math.min(this.orbit.maxRadius, this.orbit.targetRadius + delta * 0.032)
        );
        this.lastPinchDist = dist;
        return;
      }

      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      if (Math.hypot(e.clientX - this.dragStart.x, e.clientY - this.dragStart.y) > 7) {
        this.dragMoved = true;
      }

      if (this.exploreMode) {
        this.exploreYaw -= dx * 0.0045;
        this.explorePitch = Math.max(-0.9, Math.min(0.9, this.explorePitch - dy * 0.004));
      } else {
        this.orbit.targetTheta -= dx * 0.0062;
        this.orbit.targetPhi = Math.max(0.32, Math.min(1.48, this.orbit.targetPhi - dy * 0.0055));
      }
    });

    const handlePointerUp = (e) => {
      this.activeTouches.delete(e.pointerId);
      if (this.isDragging && !this.dragMoved && this.activeTouches.size === 0) {
        this._handleTap(e.clientX, e.clientY);
      }
      if (this.activeTouches.size === 0) {
        this.isDragging = false;
      }
    };

    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.exploreMode) return;
      this.orbit.targetRadius = Math.max(
        this.orbit.minRadius,
        Math.min(this.orbit.maxRadius, this.orbit.targetRadius + e.deltaY * 0.008)
      );
    }, { passive: false });
  }

  _handleTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 1. Check if user tapped an existing flower to inspect
    const flowerHits = this.raycaster.intersectObjects(this.flowerRoots, true);
    if (flowerHits.length > 0) {
      const idx = flowerHits[0].object.userData.flowerIndex;
      if (idx !== undefined && idx >= 0 && this.flowers[idx]) {
        this._openInspector(this.flowers[idx]);
        return;
      }
    }

    // 2. Otherwise check if user tapped empty ground to plant selected species
    const groundHits = this.raycaster.intersectObject(this.ground, false);
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      if (Math.hypot(pt.x, pt.z) > 22) {
        this._showToast('Move closer to the lantern-lit garden to plant');
        return;
      }
      const sp = SPECIES_MAP[this.selectedSpecies];
      this._spawnFlower(this.selectedSpecies, pt.x, pt.z, {
        initialBloom: 0.08,
        targetBloom: 1.0,
        initialGrowth: 0.06
      });
      this._spawnRipple(pt.x, pt.z, sp.swatch);
      this._updateFlowerCount();
      this.audio.playChime(5, 0.09);
      this._showToast(`Planted ${sp.name}`);
      this._closeInspector();
    }
  }

  _animate() {
    this.rafId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.autoAnimate) {
      this.elapsed += dt;
    }
    const t = this.elapsed;

    // Gentle wind intensity wave
    const wind = 0.65 + Math.sin(t * 0.42) * 0.35 + Math.sin(t * 1.15) * 0.14;

    // Update Camera
    if (this.exploreMode) {
      let fwd = 0, strafe = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) fwd += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) fwd -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) strafe += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) strafe -= 1;

      fwd += -this.joystickVec.y;
      strafe += this.joystickVec.x;

      if (fwd !== 0 || strafe !== 0) {
        const speed = 4.2 * dt;
        const forward = new THREE.Vector3(-Math.sin(this.exploreYaw), 0, -Math.cos(this.exploreYaw));
        const right = new THREE.Vector3(Math.cos(this.exploreYaw), 0, -Math.sin(this.exploreYaw));
        this.explorePos.addScaledVector(forward, fwd * speed);
        this.explorePos.addScaledVector(right, strafe * speed);
        const r = Math.hypot(this.explorePos.x, this.explorePos.z);
        if (r > 19.5) {
          this.explorePos.x *= 19.5 / r;
          this.explorePos.z *= 19.5 / r;
        }
      }
      const gy = this._terrainHeight(this.explorePos.x, this.explorePos.z) + 1.55;
      this.explorePos.y += (gy - this.explorePos.y) * 0.12;
      this.camera.position.copy(this.explorePos);

      const lookDir = new THREE.Vector3(
        -Math.sin(this.exploreYaw) * Math.cos(this.explorePitch),
        Math.sin(this.explorePitch),
        -Math.cos(this.exploreYaw) * Math.cos(this.explorePitch)
      );
      this.camera.lookAt(this.camera.position.clone().add(lookDir));
    } else {
      // Very subtle autonomous orbital drift when untouched
      if (this.autoAnimate && !this.isDragging && !this.inspectedFlower) {
        this.orbit.targetTheta += dt * 0.045;
      }
      this.orbit.currentTarget.lerp(this.orbit.target, 0.08);
      this.orbit.radius += (this.orbit.targetRadius - this.orbit.radius) * 0.08;
      this.orbit.theta += (this.orbit.targetTheta - this.orbit.theta) * 0.08;
      this.orbit.phi += (this.orbit.targetPhi - this.orbit.phi) * 0.08;

      const sinPhi = Math.sin(this.orbit.phi);
      this.camera.position.set(
        this.orbit.currentTarget.x + this.orbit.radius * sinPhi * Math.sin(this.orbit.theta),
        this.orbit.currentTarget.y + this.orbit.radius * Math.cos(this.orbit.phi),
        this.orbit.currentTarget.z + this.orbit.radius * sinPhi * Math.cos(this.orbit.theta)
      );
      this.camera.lookAt(this.orbit.currentTarget);
    }

    // Gentle living light pulse
    this.goldLight1.position.x = -2.5 + Math.sin(t * 0.45) * 1.8;
    this.goldLight1.intensity = 1.2 + Math.sin(t * 1.1) * 0.18;
    this.goldLight2.intensity = 0.85 + Math.cos(t * 0.85) * 0.15;

    // Animate flowers: sprouting, blooming, wind sway, leaf flutter, petal breathing
    for (let i = 0; i < this.flowers.length; i++) {
      const f = this.flowers[i];
      if (f.growth < f.targetGrowth) {
        f.growth = Math.min(f.targetGrowth, f.growth + dt * 0.65);
        const ease = 1 - Math.pow(1 - f.growth, 3);
        f.root.scale.setScalar(f.baseScale * (0.08 + ease * 0.92));
      }
      if (f.bloom < f.targetBloom) {
        f.bloom = Math.min(f.targetBloom, f.bloom + dt * 0.28);
      }

      if (this.autoAnimate) {
        const swayX = Math.sin(t * f.swaySpeed + f.phase) * f.swayAmp * wind;
        const swayZ = Math.cos(t * (f.swaySpeed * 0.82) + f.phase) * f.swayAmp * 0.72 * wind;
        f.root.rotation.x = swayX;
        f.root.rotation.z = swayZ;

        // Independent leaf movement
        for (let l = 0; l < f.leaves.length; l++) {
          const lf = f.leaves[l];
          lf.mesh.rotation.x = lf.baseRotX + Math.sin(t * 1.7 + lf.phase) * 0.055 * wind;
        }
      }

      // Per-petal bloom openness + subtle breathing
      for (let p = 0; p < f.petals.length; p++) {
        const pt = f.petals[p];
        const breath = this.autoAnimate ? Math.sin(t * 1.25 + pt.phase + f.phase) * 0.025 : 0;
        pt.pivot.rotation.x = pt.closedX + (pt.openX - pt.closedX) * f.bloom + breath;
      }
    }

    // Highlight ring pulse
    if (this.highlightRing.visible) {
      const s = 1.0 + Math.sin(t * 3.2) * 0.09;
      this.highlightRing.scale.set(s, s, 1);
      this.highlightRing.rotation.z = t * 0.35;
    }

    // Grass gentle wind wave (update only every other frame on low quality)
    if (this.grassMesh && this.autoAnimate && this.grassData.length > 0) {
      const dummy = new THREE.Object3D();
      const step = this.qualityKey === 'low' ? 3 : 1;
      const start = this.qualityKey === 'low' ? Math.floor(t * 60) % 3 : 0;
      for (let i = start; i < this.grassData.length; i += step) {
        const g = this.grassData[i];
        const bend = Math.sin(t * 1.45 + g.phase + g.x * 0.25) * 0.16 * wind;
        dummy.position.set(g.x, g.y, g.z);
        dummy.rotation.set(bend, g.rotY, bend * 0.55);
        dummy.scale.set(1, g.scaleY, 1);
        dummy.updateMatrix();
        this.grassMesh.setMatrixAt(i, dummy.matrix);
      }
      this.grassMesh.instanceMatrix.needsUpdate = true;
    }

    // Fireflies organic flight
    if (this.fireflyPoints && this.autoAnimate) {
      const arr = this.fireflyPoints.geometry.attributes.position.array;
      for (let i = 0; i < this.fireflyMeta.length; i++) {
        const m = this.fireflyMeta[i];
        arr[i * 3] = m.bx + Math.sin(t * m.speed + m.phase) * 1.25;
        arr[i * 3 + 1] = m.by + Math.sin(t * m.speed * 1.4 + m.phase * 1.7) * 0.55;
        arr[i * 3 + 2] = m.bz + Math.cos(t * m.speed * 0.9 + m.phase) * 1.25;
      }
      this.fireflyPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Floating pollen
    if (this.pollenPoints && this.autoAnimate) {
      const arr = this.pollenPoints.geometry.attributes.position.array;
      for (let i = 0; i < this.pollenMeta.length; i++) {
        const m = this.pollenMeta[i];
        arr[i * 3 + 1] += m.speed * dt;
        arr[i * 3] += Math.sin(t * 0.8 + m.phase) * 0.08 * dt;
        if (arr[i * 3 + 1] > 4.2) arr[i * 3 + 1] = 0.2;
      }
      this.pollenPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Drifting fallen petals
    if (this.autoAnimate) {
      for (let i = 0; i < this.fallingPetals.length; i++) {
        const fp = this.fallingPetals[i];
        fp.mesh.position.y -= fp.fallSpeed * dt;
        fp.mesh.position.x += Math.sin(t * fp.driftSpeed + fp.phase) * 0.45 * dt + 0.14 * dt;
        fp.mesh.position.z += Math.cos(t * fp.driftSpeed * 0.7 + fp.phase) * 0.28 * dt;
        fp.mesh.rotation.x += dt * 0.8;
        fp.mesh.rotation.y += dt * 0.65;
        if (fp.mesh.position.y < -0.2) {
          fp.mesh.position.y = 6.2 + Math.random() * 2.5;
          fp.mesh.position.x = (Math.random() - 0.5) * 16;
          fp.mesh.position.z = (Math.random() - 0.5) * 16;
        }
      }

      // Drifting low mist
      for (let i = 0; i < this.mistSprites.length; i++) {
        const sp = this.mistSprites[i];
        const ud = sp.userData;
        sp.position.x = ud.baseX + Math.sin(t * ud.speed + ud.phase) * 1.4;
      }
    }

    // Planting ripple rings
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.maxAge;
      if (p >= 1) {
        this.scene.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        rp.mesh.material.dispose();
        this.ripples.splice(i, 1);
      } else {
        const s = 1 + p * 4.5;
        rp.mesh.scale.set(s, s, 1);
        rp.mesh.material.opacity = (1 - p) * 0.85;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.eternalGarden = new EternalGardenApp();
});
