/**
 * js/dimensions.js — Shader-Style 3D Minecraft Worlds (Village Overworld, Crimson Nether, Aurora End)
 */

function createVoxelTexture(THREE, palette, noiseDensity = 0.4, topStripColor = null, gridOverlay = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, 16, 16);

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (Math.random() < noiseDensity) {
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  if (gridOverlay) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 7, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(7, 0, 1, 8);
    ctx.fillRect(15, 8, 1, 8);
  }

  if (topStripColor) {
    ctx.fillStyle = topStripColor;
    ctx.fillRect(0, 0, 16, 4);
    for (let x = 0; x < 16; x++) {
      if (x % 2 === 0) ctx.fillRect(x, 4, 1, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return tex;
}

class MinecraftWorldRenderer {
  constructor() {
    this.THREE = window.THREE;
    this.skyLayer = document.getElementById('voxel-sky-layer');
    if (!this.THREE || !this.skyLayer) return;

    this.skyLayer.innerHTML = '';
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'minecraft-world-canvas';
    this.canvas.style.cssText = 'position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:0;';
    this.skyLayer.appendChild(this.canvas);

    const THREE = this.THREE;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 160);
    this.camera.position.set(0, 6.4, 22);
    this.camera.lookAt(0, 3.0, 0);

    // 16x16 Pixel-Art Minecraft Textures matching reference shaders
    this.textures = {
      grassTop:    createVoxelTexture(THREE, ['#65a30d', '#4d7c0f', '#84cc16', '#3f6212'], 0.5),
      grassSide:   createVoxelTexture(THREE, ['#78350f', '#5c280b', '#92400e'], 0.4, '#65a30d'),
      dirtPath:    createVoxelTexture(THREE, ['#ca8a04', '#a16207', '#eab308', '#854d0e'], 0.45),
      farmland:    createVoxelTexture(THREE, ['#451a03', '#290f02', '#5c280b'], 0.45),
      cobble:      createVoxelTexture(THREE, ['#78716c', '#57534e', '#a8a29e', '#44403c'], 0.55, null, true),
      oakPlank:    createVoxelTexture(THREE, ['#b45309', '#92400e', '#d97706'], 0.35, null, true),
      oakLog:      createVoxelTexture(THREE, ['#5c3a21', '#452814', '#784b2a'], 0.35),
      oakLeaves:   createVoxelTexture(THREE, ['#3f6212', '#365314', '#4d7c0f', '#65a30d'], 0.55),
      netherrack:  createVoxelTexture(THREE, ['#7f1d1d', '#991b1b', '#450a0a', '#b91c1c'], 0.6),
      crimsonNyl:  createVoxelTexture(THREE, ['#991b1b', '#be123c', '#7f1d1d'], 0.5, '#be123c'),
      netherBrick: createVoxelTexture(THREE, ['#26070c', '#3b0d14', '#170407'], 0.35, null, true),
      lava:        createVoxelTexture(THREE, ['#f97316', '#ea580c', '#fde047', '#dc2626'], 0.65),
      endStone:    createVoxelTexture(THREE, ['#fef08a', '#fde047', '#eab308', '#fef9c3'], 0.5),
      purpur:      createVoxelTexture(THREE, ['#9333ea', '#7e22ce', '#a855f7', '#6b21a8'], 0.45, null, true),
      obsidian:    createVoxelTexture(THREE, ['#090514', '#1e1b4b', '#3b0764', '#110a24'], 0.45)
    };
    this.textures.lava.wrapS = THREE.RepeatWrapping;
    this.textures.lava.wrapT = THREE.RepeatWrapping;

    this.materials = {
      grassBlock: [
        new THREE.MeshLambertMaterial({ map: this.textures.grassSide }),
        new THREE.MeshLambertMaterial({ map: this.textures.grassSide }),
        new THREE.MeshLambertMaterial({ map: this.textures.grassTop }),
        new THREE.MeshLambertMaterial({ map: this.textures.grassSide }),
        new THREE.MeshLambertMaterial({ map: this.textures.grassSide }),
        new THREE.MeshLambertMaterial({ map: this.textures.grassSide })
      ],
      dirtPath:    new THREE.MeshLambertMaterial({ map: this.textures.dirtPath }),
      farmland:    new THREE.MeshLambertMaterial({ map: this.textures.farmland }),
      cobble:      new THREE.MeshLambertMaterial({ map: this.textures.cobble }),
      oakPlank:    new THREE.MeshLambertMaterial({ map: this.textures.oakPlank }),
      oakLog:      new THREE.MeshLambertMaterial({ map: this.textures.oakLog }),
      oakLeaves:   new THREE.MeshLambertMaterial({ map: this.textures.oakLeaves }),
      netherrack:  new THREE.MeshLambertMaterial({ map: this.textures.netherrack }),
      crimsonNyl:  new THREE.MeshLambertMaterial({ map: this.textures.crimsonNyl }),
      netherBrick: new THREE.MeshLambertMaterial({ map: this.textures.netherBrick }),
      lava:        new THREE.MeshBasicMaterial({ map: this.textures.lava }),
      endStone:    new THREE.MeshLambertMaterial({ map: this.textures.endStone }),
      purpur:      new THREE.MeshLambertMaterial({ map: this.textures.purpur }),
      obsidian:    new THREE.MeshLambertMaterial({ map: this.textures.obsidian })
    };

    this.activeTheme = null;
    this.isNight = false;
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.actors = {};

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    this.sunLight.position.set(16, 26, 18);
    this.scene.add(this.ambientLight, this.sunLight);

    window.addEventListener('resize', () => this.onResize());
    this.clock = new THREE.Clock();
    this.animate();
  }

  onResize() {
    if (!this.renderer || !this.camera) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  box(w, h, d, mat) {
    return new this.THREE.Mesh(new this.THREE.BoxGeometry(w, h, d), mat);
  }

  stdMat(hex, emissive = 0x000000, emissiveIntensity = 0) {
    return new this.THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.68,
      metalness: 0.08,
      emissive,
      emissiveIntensity
    });
  }

  clearWorld() {
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    this.actors = {};
  }

  buildVillageHouse(x, y, z, rotY = 0) {
    const house = new this.THREE.Group();
    house.position.set(x, y, z);
    house.rotation.y = rotY;

    // Cobblestone Base & Oak Plank Upper Walls
    const base = this.box(4.2, 1.6, 4.2, this.materials.cobble); base.position.y = 0.8;
    const upper = this.box(4.0, 2.0, 4.0, this.materials.oakPlank); upper.position.y = 2.6;
    // Corner Oak Logs
    [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([px, pz]) => {
      const log = this.box(0.45, 3.6, 0.45, this.materials.oakLog);
      log.position.set(px, 1.8, pz);
      house.add(log);
    });
    // Stepped Plank Roof
    const roof1 = this.box(5.0, 0.6, 5.0, this.materials.oakPlank); roof1.position.y = 3.9;
    const roof2 = this.box(3.8, 0.6, 3.8, this.materials.oakPlank); roof2.position.y = 4.5;
    const roof3 = this.box(2.2, 0.6, 2.2, this.materials.oakPlank); roof3.position.y = 5.1;

    // Warm Glowing Torch on Front Wall
    const torchStick = this.box(0.16, 0.55, 0.16, this.materials.oakLog);
    torchStick.position.set(1.2, 2.2, 2.15);
    torchStick.rotation.x = 0.35;
    const torchFlame = this.box(0.22, 0.22, 0.22, new this.THREE.MeshBasicMaterial({ color: 0xfef08a }));
    torchFlame.position.set(1.2, 2.5, 2.25);

    house.add(base, upper, roof1, roof2, roof3, torchStick, torchFlame);
    this.worldGroup.add(house);
  }

  buildMarketStall(x, y, z) {
    const stall = new this.THREE.Group();
    stall.position.set(x, y, z);
    [[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]].forEach(([fx, fz]) => {
      const post = this.box(0.22, 2.2, 0.22, this.materials.oakLog);
      post.position.set(fx, 1.1, fz);
      stall.add(post);
    });
    // Yellow & White Striped Canopy (Reference Image 1)
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((sx, idx) => {
      const stripe = this.box(0.6, 0.22, 2.2, this.stdMat(idx % 2 === 0 ? 0xfacc15 : 0xf8fafc));
      stripe.position.set(sx, 2.25, 0);
      stall.add(stripe);
    });
    this.worldGroup.add(stall);
  }

  buildTree(x, y, z) {
    const tree = new this.THREE.Group();
    tree.position.set(x, y, z);
    for (let i = 0; i < 4; i++) {
      const log = this.box(1, 1, 1, this.materials.oakLog);
      log.position.y = i + 0.5;
      tree.add(log);
    }
    for (let ly = 3; ly <= 5; ly++) {
      const r = ly === 5 ? 1 : 2;
      for (let lx = -r; lx <= r; lx++) {
        for (let lz = -r; lz <= r; lz++) {
          if (Math.abs(lx) === r && Math.abs(lz) === r && ly === 4) continue;
          const leaf = this.box(1, 1, 1, this.materials.oakLeaves);
          leaf.position.set(lx, ly + 0.5, lz);
          tree.add(leaf);
        }
      }
    }
    this.worldGroup.add(tree);
  }

  /* ========================================================================
     1. OVERWORLD VILLAGE SCENE (Matches Reference Images 1 & 2)
     ======================================================================== */
  buildOverworld(withMobs = true) {
    const isNight = this.isNight && !withMobs;
    const skyHex = isNight ? 0x090d1f : 0x57a6f7;
    this.scene.background = new this.THREE.Color(skyHex);
    this.scene.fog = new this.THREE.FogExp2(skyHex, 0.014);
    this.ambientLight.color.setHex(isNight ? 0x64748b : 0xfffbeb);
    this.ambientLight.intensity = isNight ? 0.55 : 0.78;
    this.sunLight.color.setHex(isNight ? 0x94a3b8 : 0xfef3c7);
    this.sunLight.intensity = isNight ? 0.35 : 1.1;

    // Bright Glowing Shader Sun / Moon Cube
    const orb = this.box(2.8, 2.8, 0.5, new this.THREE.MeshBasicMaterial({ color: isNight ? 0xe2e8f0 : 0xfef9c3 }));
    orb.position.set(14.5, 13.8, -15);
    this.worldGroup.add(orb);

    // Drifting 3D Clouds
    const clouds = [];
    const cloudMat = new this.THREE.MeshBasicMaterial({ color: isNight ? 0x334155 : 0xffffff, transparent: true, opacity: 0.88 });
    [[-13, 12.2, -9, 5.5], [3, 13.4, -12, 7], [16, 11.4, -8, 5]].forEach(([cx, cy, cz, cw]) => {
      const c = this.box(cw, 0.65, 2.6, cloudMat);
      c.position.set(cx, cy, cz);
      this.worldGroup.add(c);
      clouds.push(c);
    });
    this.actors.clouds = clouds;

    // Stepped Village Grass & Dirt Path Terrain
    for (let x = -22; x <= 22; x++) {
      for (let z = -6; z <= 6; z++) {
        const leftTerrace = x <= -8 && x >= -19 && z >= -3 && z <= 4 ? 1.5 : 0;
        const rightTerrace = x >= 8 && x <= 19 && z >= -3 && z <= 4 ? 1.0 : 0;
        const topY = -1 + leftTerrace + rightTerrace;

        const isPath = (Math.abs(x + 10) <= 1 && z >= 1) || (Math.abs(x - 10) <= 1 && z >= 1);
        const isFarm = withMobs && x >= 11 && x <= 15 && z >= 0 && z <= 3;

        const mat = isFarm ? this.materials.farmland : (isPath ? this.materials.dirtPath : this.materials.grassBlock);
        const block = this.box(1, 1 + leftTerrace + rightTerrace, 1, mat);
        block.position.set(x, -1 + (leftTerrace + rightTerrace) / 2, z);
        this.worldGroup.add(block);

        // Tall Grass Tufts scattered on meadow
        if (!isPath && !isFarm && (x * 7 + z * 13) % 9 === 0) {
          const grassTuft = this.box(0.55, 0.6, 0.55, this.materials.oakLeaves);
          grassTuft.position.set(x, topY + 0.75, z);
          this.worldGroup.add(grassTuft);
        }
      }
    }

    // Village Architecture & Oak Trees framing Left & Right Flanks
    this.buildVillageHouse(-15.5, 1.0, -2.2, 0.45);
    this.buildVillageHouse(16.0, 0.5, -2.5, -0.5);
    this.buildMarketStall(10.2, 0.5, -1.6);
    this.buildTree(-18.5, 1.0, 2.2);
    this.buildTree(18.5, 0.5, 2.5);

    if (!withMobs) return;

    // --- 3D IRON GOLEM WITH VINES & POPPY WAVING ON LEFT VILLAGE TERRACE ---
    const golem = new this.THREE.Group();
    golem.position.set(-11.4, 1.0, 2.0);
    golem.rotation.y = 0.55;

    const ironMat = this.stdMat(0xe2e8f0);
    const ironShade = this.stdMat(0x94a3b8);
    const vineMat = this.stdMat(0x4d7c0f);

    const gLegL = this.box(0.55, 1.35, 0.55, ironShade); gLegL.position.set(-0.45, 0.68, 0);
    const gLegR = this.box(0.55, 1.35, 0.55, ironShade); gLegR.position.set(0.45, 0.68, 0);
    const gPelvis = this.box(1.3, 0.45, 0.75, ironShade); gPelvis.position.set(0, 1.5, 0);
    const gTorso = this.box(1.95, 1.5, 0.95, ironMat); gTorso.position.set(0, 2.45, 0);
    const gVine1 = this.box(0.32, 1.1, 0.98, vineMat); gVine1.position.set(-0.45, 2.45, 0);
    const gVine2 = this.box(0.28, 0.85, 0.58, vineMat); gVine2.position.set(0.45, 0.85, 0);

    const gHead = this.box(0.85, 0.95, 0.85, ironMat); gHead.position.set(0, 3.6, 0.12);
    const gBrow = this.box(0.88, 0.16, 0.9, ironShade); gBrow.position.set(0, 3.85, 0.14);
    const gNose = this.box(0.22, 0.38, 0.25, ironShade); gNose.position.set(0, 3.42, 0.6);
    const gEyeL = this.box(0.16, 0.12, 0.05, this.stdMat(0xdc2626, 0xdc2626, 0.7)); gEyeL.position.set(-0.22, 3.68, 0.56);
    const gEyeR = this.box(0.16, 0.12, 0.05, this.stdMat(0xdc2626, 0xdc2626, 0.7)); gEyeR.position.set(0.22, 3.68, 0.56);

    const gArmL = this.box(0.5, 2.2, 0.55, ironMat); gArmL.position.set(-1.28, 1.95, 0);
    const gWavePivot = new this.THREE.Group();
    gWavePivot.position.set(1.28, 3.0, 0);
    const gArmR = this.box(0.5, 2.2, 0.55, ironMat); gArmR.position.set(0, -0.95, 0);
    const poppyStem = this.box(0.1, 0.4, 0.1, vineMat); poppyStem.position.set(0.1, -1.9, 0.25);
    const poppyFlower = this.box(0.28, 0.24, 0.28, this.stdMat(0xef4444, 0xef4444, 0.5)); poppyFlower.position.set(0.1, -2.12, 0.25);
    gWavePivot.add(gArmR, poppyStem, poppyFlower);

    golem.add(gLegL, gLegR, gPelvis, gTorso, gVine1, gVine2, gHead, gBrow, gNose, gEyeL, gEyeR, gArmL, gWavePivot);
    this.worldGroup.add(golem);
    this.actors.golemWave = gWavePivot;

    // --- 3D VILLAGERS FARMING GOLDEN WHEAT ON RIGHT TERRACE ---
    const wheatCrops = [];
    for (let wx = 11; wx <= 15; wx++) {
      for (let wz = 0; wz <= 3; wz++) {
        const stalk = this.box(0.68, 0.8, 0.68, this.stdMat(0xfacc15));
        stalk.position.set(wx, 0.9, wz);
        this.worldGroup.add(stalk);
        wheatCrops.push(stalk);
      }
    }
    this.actors.wheatCrops = wheatCrops;

    const villager = new this.THREE.Group();
    villager.position.set(14.2, 0.5, 2.2);
    villager.rotation.y = -0.8;

    const vBody = this.box(0.95, 1.8, 0.65, this.stdMat(0x78350f)); vBody.position.set(0, 0.9, 0);
    const vHead = this.box(0.8, 0.95, 0.8, this.stdMat(0xd99b66)); vHead.position.set(0, 2.25, 0);
    const vNose = this.box(0.22, 0.38, 0.24, this.stdMat(0xb87a4b)); vNose.position.set(0, 2.12, 0.46);
    const vHatBrim = this.box(1.38, 0.12, 1.38, this.stdMat(0xeab308)); vHatBrim.position.set(0, 2.68, 0);
    const vHatTop = this.box(0.86, 0.32, 0.86, this.stdMat(0xca8a04)); vHatTop.position.set(0, 2.86, 0);

    const hoePivot = new this.THREE.Group();
    hoePivot.position.set(0, 1.55, 0.3);
    const vArms = this.box(1.15, 0.42, 0.55, this.stdMat(0x92400e)); vArms.position.set(0, -0.1, 0.2);
    const hoeShaft = this.box(0.12, 0.12, 1.45, this.stdMat(0x5c3a21)); hoeShaft.position.set(-0.35, -0.15, 0.75);
    const hoeBlade = this.box(0.14, 0.42, 0.18, ironShade); hoeBlade.position.set(-0.35, -0.32, 1.4);
    hoePivot.add(vArms, hoeShaft, hoeBlade);

    villager.add(vBody, vHead, vNose, vHatBrim, vHatTop, hoePivot);
    this.worldGroup.add(villager);
    this.actors.villagerHoe = hoePivot;

    // --- 3D HONEY BEES BUZZING AROUND VILLAGE ---
    const bees = [];
    [[-8.8, 5.2, 4.2], [9.4, 5.4, 4.0], [-13.8, 6.4, 2.5]].forEach(([bx, by, bz], idx) => {
      const bee = new this.THREE.Group();
      bee.position.set(bx, by, bz);
      const body = this.box(0.65, 0.55, 0.85, this.stdMat(0xfacc15));
      const stripe1 = this.box(0.68, 0.58, 0.18, this.stdMat(0x1c1917)); stripe1.position.z = -0.12;
      const stripe2 = this.box(0.68, 0.58, 0.18, this.stdMat(0x1c1917)); stripe2.position.z = 0.18;
      const wingMat = new this.THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82 });
      const wingL = this.box(0.55, 0.06, 0.38, wingMat); wingL.position.set(-0.45, 0.32, 0);
      const wingR = this.box(0.55, 0.06, 0.38, wingMat); wingR.position.set(0.45, 0.32, 0);
      bee.add(body, stripe1, stripe2, wingL, wingR);
      this.worldGroup.add(bee);
      bees.push({ group: bee, wingL, wingR, baseX: bx, baseY: by, baseZ: bz, phase: idx * 2.1 });
    });
    this.actors.bees = bees;
  }

  /* ========================================================================
     2. THE NETHER CAVERN (Matches Reference Images 3 & 4)
     ======================================================================== */
  buildNether() {
    const fogHex = 0x260505;
    this.scene.background = new this.THREE.Color(fogHex);
    this.scene.fog = new this.THREE.FogExp2(fogHex, 0.02);
    this.ambientLight.color.setHex(0xfed7aa);
    this.ambientLight.intensity = 0.65;
    this.sunLight.color.setHex(0xf97316);
    this.sunLight.intensity = 1.25;

    // Glowing Molten Lava Lake Floor
    const lavaSea = this.box(72, 0.6, 30, this.materials.lava);
    lavaSea.position.set(0, -1.2, -3);
    this.worldGroup.add(lavaSea);
    this.actors.lavaSea = lavaSea;

    // Vertical Lava Waterfalls pouring from cavern ceiling (Reference Image 4)
    [[-16.5, 6.5, -6], [16.5, 6.5, -6], [-6.5, 7.5, -11]].forEach(([lx, ly, lz]) => {
      const lavaFall = this.box(0.95, 16, 0.95, this.materials.lava);
      lavaFall.position.set(lx, ly, lz);
      this.worldGroup.add(lavaFall);
    });

    // Stepped Netherrack & Crimson Nylium Cliffs on Left & Right Sweet Spots
    for (let x = -19; x <= 19; x++) {
      for (let z = -5; z <= 5; z++) {
        const isLeft = x <= -8 && x >= -18 && z >= -3 && z <= 4;
        const isRight = x >= 8 && x <= 18 && z >= -3 && z <= 4;
        if (!isLeft && !isRight) continue;

        const h = Math.abs(x) > 14 ? 2.5 : 1.2;
        const block = this.box(1, h + 1, 1, isRight ? this.materials.crimsonNyl : this.materials.netherrack);
        block.position.set(x, -0.6 + h / 2, z);
        this.worldGroup.add(block);
      }
    }

    // --- 3D NETHER FORTRESS VIADUCT & BLAZE GUARD ON LEFT CLIFF (Reference Images 3 & 4) ---
    const fortress = new this.THREE.Group();
    fortress.position.set(-13.2, 1.2, -1.2);
    fortress.rotation.y = 0.42;
    const bridge = this.box(7.2, 1.2, 2.6, this.materials.netherBrick); bridge.position.set(0, 2.4, 0);
    const p1 = this.box(1.3, 3.4, 1.3, this.materials.netherBrick); p1.position.set(-2.5, 0.7, 0);
    const p2 = this.box(1.3, 3.4, 1.3, this.materials.netherBrick); p2.position.set(0, 0.7, 0);
    const p3 = this.box(1.3, 3.4, 1.3, this.materials.netherBrick); p3.position.set(2.5, 0.7, 0);
    const tower = this.box(2.4, 4.8, 2.4, this.materials.netherBrick); tower.position.set(-2.5, 2.4, 0);
    const glowWin = this.box(0.5, 1.2, 2.5, new this.THREE.MeshBasicMaterial({ color: 0xfacc15 })); glowWin.position.set(-2.5, 2.9, 0);
    fortress.add(bridge, p1, p2, p3, tower, glowWin);
    this.worldGroup.add(fortress);

    // --- 3D GHAST WITH TEAR STREAKS & SWAYING TENTACLES (Reference Image 3) ---
    const ghast = new this.THREE.Group();
    ghast.position.set(11.6, 8.0, -1.5);
    ghast.rotation.y = -0.45;
    const ghastBody = this.box(2.7, 2.7, 2.7, this.stdMat(0xf8fafc));
    const gEyeL = this.box(0.58, 0.2, 0.1, this.stdMat(0x334155)); gEyeL.position.set(-0.62, 0.25, 1.37);
    const gEyeR = this.box(0.58, 0.2, 0.1, this.stdMat(0x334155)); gEyeR.position.set(0.62, 0.25, 1.37);
    const gTearL = this.box(0.18, 0.65, 0.08, this.stdMat(0x94a3b8)); gTearL.position.set(-0.62, -0.18, 1.36);
    const gTearR = this.box(0.18, 0.65, 0.08, this.stdMat(0x94a3b8)); gTearR.position.set(0.62, -0.18, 1.36);
    const gMouth = this.box(0.68, 0.45, 0.1, this.stdMat(0x7f1d1d, 0xdc2626, 0.5)); gMouth.position.set(0, -0.52, 1.37);
    ghast.add(ghastBody, gEyeL, gEyeR, gTearL, gTearR, gMouth);

    const tentacles = [];
    for (let tx = -0.85; tx <= 0.85; tx += 0.55) {
      for (let tz = -0.75; tz <= 0.75; tz += 0.75) {
        const tent = this.box(0.28, 1.7, 0.28, this.stdMat(0xe2e8f0));
        tent.position.set(tx, -2.0, tz);
        ghast.add(tent);
        tentacles.push(tent);
      }
    }
    this.worldGroup.add(ghast);
    this.actors.ghast = ghast;
    this.actors.ghastTentacles = tentacles;

    // --- 3D PIGLIN INSPECTING GOLD INGOT ON CRIMSON CLIFF ---
    const piglin = new this.THREE.Group();
    piglin.position.set(11.6, 0.6, 2.2);
    piglin.rotation.y = -0.65;

    const pSkin = this.stdMat(0xf4a28c);
    const pLegL = this.box(0.38, 0.9, 0.38, this.stdMat(0x3f2305)); pLegL.position.set(-0.22, 0.45, 0);
    const pLegR = this.box(0.38, 0.9, 0.38, this.stdMat(0x3f2305)); pLegR.position.set(0.22, 0.45, 0);
    const pTorso = this.box(0.88, 1.1, 0.48, this.stdMat(0x5c3a21)); pTorso.position.set(0, 1.45, 0);
    const pBelt = this.box(0.92, 0.2, 0.52, this.stdMat(0xfacc15, 0xfacc15, 0.4)); pBelt.position.set(0, 1.0, 0);
    const pHead = this.box(0.92, 0.82, 0.82, pSkin); pHead.position.set(0, 2.4, 0);
    const pSnout = this.box(0.42, 0.32, 0.22, this.stdMat(0xe07a5f)); pSnout.position.set(0, 2.28, 0.46);
    const pEarL = this.box(0.14, 0.48, 0.32, this.stdMat(0xe07a5f)); pEarL.position.set(-0.52, 2.42, 0);
    const pEarR = this.box(0.14, 0.48, 0.32, this.stdMat(0xe07a5f)); pEarR.position.set(0.52, 2.42, 0);

    const goldPivot = new this.THREE.Group();
    goldPivot.position.set(0, 1.75, 0.2);
    const pArmL = this.box(0.35, 0.9, 0.35, pSkin); pArmL.position.set(-0.62, -0.2, 0.35); pArmL.rotation.x = -0.9;
    const pArmR = this.box(0.35, 0.9, 0.35, pSkin); pArmR.position.set(0.62, -0.2, 0.35); pArmR.rotation.x = -0.9;
    const goldIngot = this.box(0.68, 0.24, 0.38, this.stdMat(0xfacc15, 0xfacc15, 0.8));
    goldIngot.position.set(0, -0.25, 0.72);
    goldPivot.add(pArmL, pArmR, goldIngot);

    piglin.add(pLegL, pLegR, pTorso, pBelt, pHead, pSnout, pEarL, pEarR, goldPivot);
    this.worldGroup.add(piglin);
    this.actors.piglinGold = goldPivot;

    // Rising Glowing Lava Embers
    const embers = [];
    const emberMat = new this.THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 20; i++) {
      const e = this.box(0.22, 0.22, 0.22, emberMat);
      e.position.set((Math.random() - 0.5) * 34, -0.8 + Math.random() * 6, (Math.random() - 0.5) * 10);
      this.worldGroup.add(e);
      embers.push(e);
    }
    this.actors.embers = embers;
  }

  /* ========================================================================
     3. THE END AURORA & DRAGON ARENA (Matches Reference Images 5 & 6)
     ======================================================================== */
  buildEnd() {
    const voidHex = 0x16092b;
    this.scene.background = new this.THREE.Color(voidHex);
    this.scene.fog = new this.THREE.FogExp2(voidHex, 0.016);
    this.ambientLight.color.setHex(0xf3e8ff);
    this.ambientLight.intensity = 0.7;
    this.sunLight.color.setHex(0xd8b4fe);
    this.sunLight.intensity = 1.05;

    // Violet Aurora Sky Pillars & Starfield (Reference Image 5)
    const starMat = new this.THREE.MeshBasicMaterial({ color: 0xfaf5ff });
    for (let i = 0; i < 55; i++) {
      const s = this.box(0.2, 0.2, 0.2, starMat);
      s.position.set((Math.random() - 0.5) * 52, 2 + Math.random() * 15, -14 - Math.random() * 12);
      this.worldGroup.add(s);
    }
    const auroraMat = new this.THREE.MeshBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.14 });
    [-16, -8, 0, 9, 17].forEach((ax, idx) => {
      const ribbon = this.box(4.5, 18, 0.4, auroraMat);
      ribbon.position.set(ax, 8.5, -16 - (idx % 2) * 3);
      this.worldGroup.add(ribbon);
    });

    // 3D End Stone Islands on Left & Right Flanks
    for (let x = -19; x <= 19; x++) {
      for (let z = -5; z <= 5; z++) {
        const isLeft = x <= -8 && x >= -18 && z >= -3 && z <= 4;
        const isRight = x >= 8 && x <= 18 && z >= -3 && z <= 4;
        if (!isLeft && !isRight) continue;
        const block = this.box(1, 1.4, 1, this.materials.endStone);
        block.position.set(x, -0.7, z);
        this.worldGroup.add(block);
      }
    }

    // --- END CITY PURPUR TOWER ON FAR LEFT ISLAND (Reference Image 5) ---
    const endCity = new this.THREE.Group();
    endCity.position.set(-15.5, 0, -2.5);
    const stem = this.box(1.6, 5.2, 1.6, this.materials.purpur); stem.position.y = 2.6;
    const room = this.box(3.2, 2.2, 3.2, this.materials.endStone); room.position.y = 5.4;
    const roof = this.box(3.8, 0.8, 3.8, this.materials.purpur); roof.position.y = 6.8;
    const lantern = this.box(0.5, 0.5, 0.5, new this.THREE.MeshBasicMaterial({ color: 0xfef08a })); lantern.position.set(0, 5.4, 1.65);
    endCity.add(stem, room, roof, lantern);
    this.worldGroup.add(endCity);

    // --- 3D OBSIDIAN PILLARS WITH FLOATING END CRYSTALS (Reference Image 6) ---
    const crystals = [];
    [[-11.2, 5.2, 1.2], [14.6, 6.4, -1.2]].forEach(([tx, th, tz]) => {
      const pillar = this.box(2.2, th, 2.2, this.materials.obsidian);
      pillar.position.set(tx, th / 2, tz);
      this.worldGroup.add(pillar);

      const crystalGroup = new this.THREE.Group();
      crystalGroup.position.set(tx, th + 1.35, tz);
      const outerCube = new this.THREE.Mesh(
        new this.THREE.OctahedronGeometry(0.78, 0),
        new this.THREE.MeshBasicMaterial({ color: 0xf0abfc, wireframe: true })
      );
      const innerCore = new this.THREE.Mesh(
        new this.THREE.OctahedronGeometry(0.46, 0),
        new this.THREE.MeshBasicMaterial({ color: 0xe879f9 })
      );
      crystalGroup.add(outerCube, innerCore);
      this.worldGroup.add(crystalGroup);
      crystals.push({ group: crystalGroup, baseY: th + 1.35 });
    });
    this.actors.crystals = crystals;

    // --- 3D ENDER DRAGON WITH ARTICULATED WINGS FLYING IN UPPER SKY ---
    const dragon = new this.THREE.Group();
    dragon.position.set(0, 9.4, -3);
    const dBlack = this.stdMat(0x18181b);
    const dGray = this.stdMat(0x52525b);
    const dSpine = this.stdMat(0xc084fc, 0xa855f7, 0.6);

    const dTorso = this.box(1.6, 1.2, 3.4, dBlack);
    const dNeck = this.box(0.75, 0.75, 1.8, dBlack); dNeck.position.set(0, 0.35, 2.3);
    const dHead = this.box(1.1, 0.9, 1.4, dBlack); dHead.position.set(0, 0.45, 3.5);
    const dSnout = this.box(0.85, 0.45, 0.9, dGray); dSnout.position.set(0, 0.3, 4.4);
    const dEyeL = this.box(0.24, 0.16, 0.1, this.stdMat(0xf0abfc, 0xe879f9, 1.0)); dEyeL.position.set(-0.42, 0.62, 4.22);
    const dEyeR = this.box(0.24, 0.16, 0.1, this.stdMat(0xf0abfc, 0xe879f9, 1.0)); dEyeR.position.set(0.42, 0.62, 4.22);
    const dTail = this.box(0.55, 0.55, 3.2, dBlack); dTail.position.set(0, 0.1, -3.1);
    const dCrest = this.box(0.25, 0.35, 2.8, dSpine); dCrest.position.set(0, 0.75, 0);

    const dWingLPivot = new this.THREE.Group();
    dWingLPivot.position.set(-0.8, 0.4, 0.3);
    const wingMeshL = this.box(4.0, 0.12, 2.2, dGray); wingMeshL.position.set(-2.0, 0, 0);
    dWingLPivot.add(wingMeshL);

    const dWingRPivot = new this.THREE.Group();
    dWingRPivot.position.set(0.8, 0.4, 0.3);
    const wingMeshR = this.box(4.0, 0.12, 2.2, dGray); wingMeshR.position.set(2.0, 0, 0);
    dWingRPivot.add(wingMeshR);

    dragon.add(dTorso, dNeck, dHead, dSnout, dEyeL, dEyeR, dTail, dCrest, dWingLPivot, dWingRPivot);
    this.worldGroup.add(dragon);
    this.actors.dragon = dragon;
    this.actors.dragonWings = [dWingLPivot, dWingRPivot];

    // --- 3D ENDERMAN HOLDING GLOWING ENDER PEARL ON RIGHT END STONE ISLAND ---
    const enderman = new this.THREE.Group();
    enderman.position.set(10.8, 0, 2.2);
    enderman.rotation.y = -0.62;

    const eBodyMat = this.stdMat(0x09090b);
    const eLegL = this.box(0.24, 2.1, 0.24, eBodyMat); eLegL.position.set(-0.22, 1.05, 0);
    const eLegR = this.box(0.24, 2.1, 0.24, eBodyMat); eLegR.position.set(0.22, 1.05, 0);
    const eTorso = this.box(0.76, 1.15, 0.42, eBodyMat); eTorso.position.set(0, 2.65, 0);
    const eHead = this.box(0.76, 0.76, 0.76, eBodyMat); eHead.position.set(0, 3.6, 0);
    const eEyeL = this.box(0.26, 0.1, 0.05, this.stdMat(0xf0abfc, 0xe879f9, 1.0)); eEyeL.position.set(-0.22, 3.6, 0.39);
    const eEyeR = this.box(0.26, 0.1, 0.05, this.stdMat(0xf0abfc, 0xe879f9, 1.0)); eEyeR.position.set(0.22, 3.6, 0.39);

    const eArmL = this.box(0.22, 2.0, 0.22, eBodyMat); eArmL.position.set(-0.52, 2.45, 0.45); eArmL.rotation.x = -0.65;
    const eArmR = this.box(0.22, 2.0, 0.22, eBodyMat); eArmR.position.set(0.52, 2.45, 0.45); eArmR.rotation.x = -0.65;

    const enderPearl = new this.THREE.Mesh(
      new this.THREE.DodecahedronGeometry(0.4, 0),
      this.stdMat(0x14b8a6, 0x2dd4bf, 1.0)
    );
    enderPearl.position.set(0, 1.85, 1.05);

    enderman.add(eLegL, eLegR, eTorso, eHead, eEyeL, eEyeR, eArmL, eArmR, enderPearl);
    this.worldGroup.add(enderman);
    this.actors.enderPearl = enderPearl;
  }

  setDimension(theme, isNight) {
    if (theme === this.activeTheme && isNight === this.isNight) return;
    this.activeTheme = theme;
    this.isNight = isNight;
    this.clearWorld();

    if (theme === 'theme-overworld') {
      this.buildOverworld(true);
    } else if (theme === 'theme-nether') {
      this.buildNether();
    } else if (theme === 'theme-end') {
      this.buildEnd();
    } else {
      this.buildOverworld(false);
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    if (this.actors.clouds) {
      this.actors.clouds.forEach((c, i) => {
        c.position.x += 0.012 + i * 0.004;
        if (c.position.x > 24) c.position.x = -24;
      });
    }

    if (this.actors.golemWave) {
      this.actors.golemWave.rotation.z = 2.45 + Math.sin(t * 4.2) * 0.35;
    }
    if (this.actors.villagerHoe) {
      this.actors.villagerHoe.rotation.x = Math.sin(t * 4.5) * 0.42;
    }
    if (this.actors.wheatCrops) {
      this.actors.wheatCrops.forEach((w, idx) => {
        w.rotation.z = Math.sin(t * 2.5 + idx) * 0.06;
      });
    }
    if (this.actors.bees) {
      this.actors.bees.forEach(b => {
        b.wingL.rotation.z = Math.sin(t * 28) * 0.65;
        b.wingR.rotation.z = -Math.sin(t * 28) * 0.65;
        b.group.position.x = b.baseX + Math.sin(t * 1.4 + b.phase) * 1.6;
        b.group.position.y = b.baseY + Math.cos(t * 2.2 + b.phase) * 0.55;
        b.group.position.z = b.baseZ + Math.cos(t * 1.1 + b.phase) * 1.1;
        b.group.rotation.y = Math.cos(t * 1.4 + b.phase) * 0.6;
      });
    }

    if (this.actors.lavaSea) {
      this.actors.lavaSea.position.y = -1.2 + Math.sin(t * 2) * 0.08;
      this.textures.lava.offset.x = (t * 0.06) % 1;
      this.textures.lava.offset.y = (t * 0.04) % 1;
    }
    if (this.actors.ghast) {
      this.actors.ghast.position.y = 8.0 + Math.sin(t * 1.6) * 0.55;
      this.actors.ghast.position.x = 11.6 + Math.cos(t * 0.7) * 1.4;
      this.actors.ghastTentacles?.forEach((tent, idx) => {
        tent.rotation.x = Math.sin(t * 3 + idx) * 0.22;
      });
    }
    if (this.actors.piglinGold) {
      this.actors.piglinGold.rotation.x = Math.sin(t * 3.2) * 0.18;
      this.actors.piglinGold.rotation.y = Math.cos(t * 2.1) * 0.14;
    }
    if (this.actors.embers) {
      this.actors.embers.forEach(e => {
        e.position.y += 0.035;
        if (e.position.y > 7) e.position.y = -0.8;
      });
    }

    if (this.actors.crystals) {
      this.actors.crystals.forEach(c => {
        c.group.position.y = c.baseY + Math.sin(t * 2.6) * 0.32;
        c.group.rotation.y = t * 1.8;
      });
    }
    if (this.actors.dragon) {
      const angle = t * 0.55;
      const nextAngle = angle + 0.05;
      const x = Math.sin(angle) * 14.5;
      const z = -4 + Math.cos(angle * 2) * 3.5;
      const y = 9.0 + Math.sin(angle * 2) * 0.9;
      this.actors.dragon.position.set(x, y, z);

      const nx = Math.sin(nextAngle) * 14.5;
      const nz = -4 + Math.cos(nextAngle * 2) * 3.5;
      this.actors.dragon.lookAt(nx, y, nz);

      const flap = Math.sin(t * 7.5) * 0.55;
      this.actors.dragonWings[0].rotation.z = flap;
      this.actors.dragonWings[1].rotation.z = -flap;
    }
    if (this.actors.enderPearl) {
      this.actors.enderPearl.rotation.y = t * 2.5;
      this.actors.enderPearl.position.y = 1.85 + Math.sin(t * 3.5) * 0.1;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

let worldInstance = null;

export function syncDimensionBackdrop() {
  if (!worldInstance && window.THREE) {
    worldInstance = new MinecraftWorldRenderer();
  }
  if (!worldInstance) return;

  const body = document.body;
  let activeTheme = 'theme-minecraft-home';
  if (body.classList.contains('theme-overworld')) activeTheme = 'theme-overworld';
  else if (body.classList.contains('theme-nether')) activeTheme = 'theme-nether';
  else if (body.classList.contains('theme-end')) activeTheme = 'theme-end';

  const isNight = body.getAttribute('data-time-of-day') === 'night';
  worldInstance.setDimension(activeTheme, isNight);
}

export function initDimensionBackdropObserver() {
  syncDimensionBackdrop();
  const observer = new MutationObserver(() => syncDimensionBackdrop());
  observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-time-of-day'] });
}