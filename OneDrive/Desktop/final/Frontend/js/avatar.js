/**
 * js/avatar.js — True WebGL 3D Minecraft Character Engine (Three.js)
 */

export const AVATAR_OPTIONS = {
  skin: {
    ADVENTURER: { label: 'Classic Steve',      head: 0xc68652, hair: 0x3b2313, shirt: 0x00a8b5, pants: 0x3b3296, shoes: 0x4b5563, eyes: 0x3b2f9e },
    ALEX:       { label: 'Classic Alex',       head: 0xeab896, hair: 0xc25e1a, shirt: 0x65a30d, pants: 0x52473b, shoes: 0x44403c, eyes: 0x2e7d32 },
    ENDERMAN:   { label: 'Ender Knight',       head: 0x18181b, hair: 0x09090b, shirt: 0x27272a, pants: 0x18181b, shoes: 0x09090b, eyes: 0xe879f9 },
    ZOMBIE:     { label: 'Overworld Zombie',   head: 0x559e48, hair: 0x2d5925, shirt: 0x0097a7, pants: 0x39328c, shoes: 0x374151, eyes: 0x111827 },
    REDSTONE:   { label: 'Redstone Engineer',  head: 0xd99b66, hair: 0x6b1c1c, shirt: 0xdc2626, pants: 0x1f2937, shoes: 0x18181b, eyes: 0xfacc15 },
    WARDEN:     { label: 'Deep Dark Warden',   head: 0x0f293a, hair: 0x0284c7, shirt: 0x0d4a5e, pants: 0x091926, shoes: 0x020617, eyes: 0x38bdf8 },
    BLAZE:      { label: 'Nether Blaze Guard', head: 0xf59e0b, hair: 0xfef08a, shirt: 0xb91c1c, pants: 0x451a03, shoes: 0x1c1917, eyes: 0xfef08a }
  },
  helmet: {
    NONE:       { label: 'No Helmet',          color: null,     trim: null },
    LEATHER:    { label: 'Leather Cap',        color: 0x854d27, trim: 0xa16207 },
    IRON:       { label: 'Iron Helmet',        color: 0xd1d5db, trim: 0xf8fafc },
    GOLD:       { label: 'Golden Crown',       color: 0xfacc15, trim: 0xfef08a },
    DIAMOND:    { label: 'Diamond Helmet',     color: 0x38bdf8, trim: 0xbae6fd },
    NETHERITE:  { label: 'Netherite Helmet',   color: 0x44403c, trim: 0xf97316 },
    DRAGON:     { label: 'Ender Dragon Hood',  color: 0x3b0764, trim: 0xe879f9 }
  },
  item: {
    SWORD:      { label: 'Wooden Sword',       blade: 0xa16207, hilt: 0x5c3a21 },
    DIAMOND_SW: { label: 'Diamond Sword',      blade: 0x38bdf8, hilt: 0x0369a1 },
    PICKAXE:    { label: 'Diamond Pickaxe',    blade: 0x38bdf8, hilt: 0x78350f },
    TRIDENT:    { label: 'Prismarine Trident', blade: 0x2dd4bf, hilt: 0x0f766e },
    BOOK:       { label: 'Enchanted Java Tome',blade: 0x9333ea, hilt: 0xfacc15 },
    TORCH:      { label: 'Redstone Torch',     blade: 0xef4444, hilt: 0x78350f },
    TOTEM:      { label: 'Totem of Undying',   blade: 0xfacc15, hilt: 0x4ade80 }
  },
  pet: {
    NONE:       { label: 'No Companion',       color: null },
    WOLF:       { label: 'Tamed Wolf',         color: 0xe5e7eb, accent: 0xef4444 },
    AXOLOTL:    { label: 'Baby Axolotl',       color: 0xf472b6, accent: 0xdb2777 },
    ALLAY:      { label: 'Allay Spirit',       color: 0x38bdf8, accent: 0xbae6fd },
    CREEPER:    { label: 'Mini Creeper',       color: 0x22c55e, accent: 0x090a0d },
    BEE:        { label: 'Honey Bee',          color: 0xfacc15, accent: 0x1c1917 }
  },
  cape: {
    NONE:       { label: 'No Cape',            primary: null },
    EMERALD:    { label: 'Emerald Cape',       primary: 0x16a34a },
    NETHER:     { label: 'Blaze Nether Cape',  primary: 0xea580c },
    ENDER:      { label: 'Ender Void Cape',    primary: 0x7e22ce },
    ENCHANTED:  { label: 'WIX1002 Cadet Cape', primary: 0x0284c7 }
  },
  pose: {
    IDLE:       { label: 'Hero Stance' },
    WAVE:       { label: 'Wave' },
    BATTLE:     { label: 'Battle Slash' },
    VICTORY:    { label: 'Victory Jump' }
  }
};

function toCssHex(num) {
  return '#' + (num ?? 0).toString(16).padStart(6, '0');
}

/**
 * Compact 2D badge avatar for top Navbar & Leaderboard rows
 */
export function renderPixelAvatarSVG(avatar = {}, size = 28) {
  const skin = AVATAR_OPTIONS.skin[avatar.skin] || AVATAR_OPTIONS.skin.ADVENTURER;
  const helmet = AVATAR_OPTIONS.helmet[avatar.helmet] || AVATAR_OPTIONS.helmet.DIAMOND;
  return `
    <svg viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" style="border-radius:4px; vertical-align:middle;">
      <rect x="2" y="2" width="12" height="12" fill="${toCssHex(skin.head)}" />
      <rect x="2" y="2" width="12" height="3" fill="${toCssHex(skin.hair)}" />
      <rect x="4" y="7" width="2" height="2" fill="#ffffff" />
      <rect x="5" y="7" width="1" height="2" fill="${toCssHex(skin.eyes)}" />
      <rect x="10" y="7" width="2" height="2" fill="#ffffff" />
      <rect x="10" y="7" width="1" height="2" fill="${toCssHex(skin.eyes)}" />
      <rect x="6" y="11" width="4" height="1" fill="#7c4a32" />
      ${helmet.color ? `<rect x="1" y="1" width="14" height="4" fill="${toCssHex(helmet.color)}" />` : ''}
    </svg>
  `;
}

/**
 * Builds a true 3D WebGL Minecraft Character Mesh with Three.js
 */
function buildThreeCharacter(THREE, avatar) {
  const skin = AVATAR_OPTIONS.skin[avatar.skin] || AVATAR_OPTIONS.skin.ADVENTURER;
  const helmet = AVATAR_OPTIONS.helmet[avatar.helmet] || AVATAR_OPTIONS.helmet.DIAMOND;
  const itemKey = AVATAR_OPTIONS.item[avatar.item] ? avatar.item : 'PICKAXE';
  const item = AVATAR_OPTIONS.item[itemKey];
  const pet = AVATAR_OPTIONS.pet[avatar.pet] || AVATAR_OPTIONS.pet.WOLF;
  const cape = AVATAR_OPTIONS.cape[avatar.cape] || AVATAR_OPTIONS.cape.ENCHANTED;

  const mat = (hex, rough = 0.65, metal = 0.08) =>
    new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });

  const box = (w, h, d, material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const root = new THREE.Group();

  // 1. HEAD GROUP (8x8x8 units -> 0.8 x 0.8 x 0.8)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.5, 0);
  const headMesh = box(0.8, 0.8, 0.8, mat(skin.head));
  headMesh.position.y = 0.4;
  headPivot.add(headMesh);

  // 3D Hair Cap (top + back + sideburns)
  const hairTop = box(0.82, 0.22, 0.82, mat(skin.hair));
  hairTop.position.set(0, 0.72, 0);
  const hairBack = box(0.82, 0.65, 0.14, mat(skin.hair));
  hairBack.position.set(0, 0.42, -0.35);
  headPivot.add(hairTop, hairBack);

  // 3D Eyes & Nose on +Z Front Face
  const eyeWhiteL = box(0.18, 0.1, 0.03, mat(0xffffff, 0.4));
  eyeWhiteL.position.set(-0.2, 0.42, 0.405);
  const pupilL = box(0.09, 0.1, 0.035, mat(skin.eyes, 0.3));
  pupilL.position.set(-0.16, 0.42, 0.408);

  const eyeWhiteR = box(0.18, 0.1, 0.03, mat(0xffffff, 0.4));
  eyeWhiteR.position.set(0.2, 0.42, 0.405);
  const pupilR = box(0.09, 0.1, 0.035, mat(skin.eyes, 0.3));
  pupilR.position.set(0.16, 0.42, 0.408);

  const nose = box(0.14, 0.1, 0.05, mat(skin.head));
  nose.position.set(0, 0.3, 0.415);
  const mouth = box(0.28, 0.07, 0.03, mat(0x7c4a32));
  mouth.position.set(0, 0.18, 0.405);
  headPivot.add(eyeWhiteL, pupilL, eyeWhiteR, pupilR, nose, mouth);

  // 3D Armor Helmet Shell
  if (helmet.color) {
    const helmMat = mat(helmet.color, 0.32, 0.45);
    const trimMat = mat(helmet.trim, 0.25, 0.55);
    const helmTop = box(0.9, 0.28, 0.9, helmMat);
    helmTop.position.set(0, 0.74, 0);
    const helmBack = box(0.9, 0.72, 0.14, helmMat);
    helmBack.position.set(0, 0.45, -0.4);
    const helmLeft = box(0.12, 0.55, 0.88, helmMat);
    helmLeft.position.set(-0.41, 0.52, 0);
    const helmRight = box(0.12, 0.55, 0.88, helmMat);
    helmRight.position.set(0.41, 0.52, 0);
    const helmNoseGuard = box(0.14, 0.24, 0.1, trimMat);
    helmNoseGuard.position.set(0, 0.56, 0.43);
    headPivot.add(helmTop, helmBack, helmLeft, helmRight, helmNoseGuard);

    if (avatar.helmet === 'DRAGON') {
      const hornL = box(0.14, 0.28, 0.22, trimMat);
      hornL.position.set(-0.28, 0.96, -0.05);
      const hornR = box(0.14, 0.28, 0.22, trimMat);
      hornR.position.set(0.28, 0.96, -0.05);
      headPivot.add(hornL, hornR);
    }
  }
  root.add(headPivot);

  // 2. TORSO (8x12x4 -> 0.8 x 1.15 x 0.42)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.92, 0);
  const torsoMesh = box(0.8, 1.15, 0.42, mat(skin.shirt));
  torsoPivot.add(torsoMesh);

  // 3D Cape
  let capePivot = null;
  if (cape.primary) {
    capePivot = new THREE.Group();
    capePivot.position.set(0, 0.54, -0.23);
    const capeMesh = box(0.74, 1.25, 0.06, mat(cape.primary, 0.55, 0.15));
    capeMesh.position.set(0, -0.62, -0.02);
    capePivot.add(capeMesh);
    capePivot.rotation.x = 0.22;
    torsoPivot.add(capePivot);
  }
  root.add(torsoPivot);

  // 3. LEFT & RIGHT ARMS (4x12x4 -> 0.38 x 1.12 x 0.38)
  const makeArm = (sideSign) => {
    const pivot = new THREE.Group();
    pivot.position.set(sideSign * 0.6, 1.44, 0);
    const sleeve = box(0.4, 0.36, 0.4, mat(skin.shirt));
    sleeve.position.y = -0.18;
    const armSkin = box(0.38, 0.78, 0.38, mat(skin.head));
    armSkin.position.y = -0.74;
    pivot.add(sleeve, armSkin);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // 3D Held Weapon / Tool attached to Right Hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -1.02, 0.22);
  weaponGroup.rotation.x = Math.PI / 2.4;

  const hiltMat = mat(item.hilt, 0.7, 0.1);
  const bladeMat = mat(item.blade, 0.25, 0.6);

  if (itemKey === 'PICKAXE') {
    const shaft = box(0.1, 1.05, 0.1, hiltMat);
    shaft.position.y = 0.35;
    const headBar = box(0.95, 0.14, 0.14, bladeMat);
    headBar.position.y = 0.82;
    const tipL = box(0.14, 0.22, 0.14, bladeMat);
    tipL.position.set(-0.48, 0.7, 0);
    const tipR = box(0.14, 0.22, 0.14, bladeMat);
    tipR.position.set(0.48, 0.7, 0);
    weaponGroup.add(shaft, headBar, tipL, tipR);
  } else if (itemKey === 'TRIDENT') {
    const shaft = box(0.09, 1.35, 0.09, hiltMat);
    shaft.position.y = 0.45;
    const fork = box(0.46, 0.12, 0.12, bladeMat);
    fork.position.y = 1.1;
    const p1 = box(0.08, 0.32, 0.08, bladeMat); p1.position.set(-0.18, 1.28, 0);
    const p2 = box(0.08, 0.38, 0.08, bladeMat); p2.position.set(0, 1.31, 0);
    const p3 = box(0.08, 0.32, 0.08, bladeMat); p3.position.set(0.18, 1.28, 0);
    weaponGroup.add(shaft, fork, p1, p2, p3);
  } else if (itemKey === 'BOOK') {
    const cover = box(0.42, 0.54, 0.14, bladeMat);
    cover.position.y = 0.25;
    const pages = box(0.36, 0.48, 0.16, mat(0xfef08a, 0.8));
    pages.position.set(0.02, 0.25, 0);
    weaponGroup.add(cover, pages);
  } else if (itemKey === 'TORCH') {
    const stick = box(0.14, 0.72, 0.14, hiltMat);
    stick.position.y = 0.28;
    const ember = box(0.18, 0.2, 0.18, new THREE.MeshStandardMaterial({ color: item.blade, emissive: 0xef4444, emissiveIntensity: 0.8 }));
    ember.position.y = 0.72;
    weaponGroup.add(stick, ember);
  } else if (itemKey === 'TOTEM') {
    const body = box(0.36, 0.56, 0.14, bladeMat);
    body.position.y = 0.28;
    const wings = box(0.72, 0.18, 0.12, bladeMat);
    wings.position.y = 0.36;
    const gems = box(0.22, 0.1, 0.16, mat(0x22c55e, 0.2, 0.5));
    gems.position.y = 0.42;
    weaponGroup.add(body, wings, gems);
  } else {
    // 3D Sword / Broadsword
    const grip = box(0.1, 0.3, 0.1, hiltMat);
    grip.position.y = 0.08;
    const guard = box(0.44, 0.1, 0.14, hiltMat);
    guard.position.y = 0.25;
    const blade = box(0.14, 0.95, 0.06, bladeMat);
    blade.position.y = 0.76;
    weaponGroup.add(grip, guard, blade);
  }
  rightArm.add(weaponGroup);
  root.add(leftArm, rightArm);

  // 4. LEFT & RIGHT LEGS (4x12x4 -> 0.38 x 1.12 x 0.4)
  const makeLeg = (sideSign) => {
    const pivot = new THREE.Group();
    pivot.position.set(sideSign * 0.2, 0.35, 0);
    const leg = box(0.38, 0.9, 0.4, mat(skin.pants));
    leg.position.y = -0.45;
    const boot = box(0.4, 0.24, 0.42, mat(skin.shoes, 0.8));
    boot.position.y = -1.0;
    pivot.add(leg, boot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  root.add(leftLeg, rightLeg);

  // 5. 3D COMPANION PET CUBOID
  let petPivot = null;
  if (pet.color) {
    petPivot = new THREE.Group();
    petPivot.position.set(-1.05, -0.52, 0.35);
    const petBody = box(0.44, 0.38, 0.52, mat(pet.color));
    const petHead = box(0.38, 0.36, 0.36, mat(pet.color));
    petHead.position.set(0, 0.16, 0.34);
    const earL = box(0.1, 0.14, 0.08, mat(pet.accent));
    earL.position.set(-0.12, 0.38, 0.32);
    const earR = box(0.1, 0.14, 0.08, mat(pet.accent));
    earR.position.set(0.12, 0.38, 0.32);
    const pEyeL = box(0.07, 0.07, 0.03, mat(0x090a0d));
    pEyeL.position.set(-0.09, 0.18, 0.53);
    const pEyeR = box(0.07, 0.07, 0.03, mat(0x090a0d));
    pEyeR.position.set(0.09, 0.18, 0.53);
    petPivot.add(petBody, petHead, earL, earR, pEyeL, pEyeR);
    root.add(petPivot);
  }

  return { root, headPivot, torsoPivot, leftArm, rightArm, leftLeg, rightLeg, capePivot, petPivot };
}

export function mountAvatarCustomizer(containerId, store, apiAdapter, showToast) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let draftAvatar = {
    skin: 'ADVENTURER',
    helmet: 'DIAMOND',
    item: 'PICKAXE',
    pet: 'WOLF',
    cape: 'ENCHANTED',
    pose: 'IDLE',
    ...(store.getState().avatar || {})
  };

  const isBm = () => (store.getState().lang || 'en') === 'bm';

  container.innerHTML = `
    <div class="avatar-studio">
      <div class="avatar-stage-column">
        <div class="avatar-stage-box" id="avatar-3d-viewport" title="Drag 360° in any direction">
          <canvas id="avatar-webgl-canvas" width="220" height="235"></canvas>
        </div>
        <div class="avatar-stage-hint">🔄 Drag 360° 3D • <a href="#" id="toggle-360-spin" style="color:#38bdf8; text-decoration:none;">Auto-Spin</a></div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
          <div>
            <h3 style="margin:0; font-size:0.95rem; color:var(--color-overworld);">⚔️ 3D Voxel Character Forge</h3>
            <p style="margin:4px 0 0; font-size:0.8rem; color:var(--text-muted);">Real-time WebGL 3D Minecraft model with lighting, shadows & poses</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" id="btn-reset-3d" title="Reset 3D Camera">🧭 Front</button>
            <button type="button" id="btn-random-avatar">🎲 Randomize</button>
            <button type="button" id="btn-save-avatar" class="btn-primary">💾 Equip & Save</button>
          </div>
        </div>

        <div class="pose-pill-bar" id="pose-pill-bar"></div>
        <div class="avatar-controls-grid" id="avatar-select-grid"></div>
      </div>
    </div>
  `;

  // Setup Three.js WebGL Renderer, Scene, Lights, and 3D Pedestal
  const canvas = document.getElementById('avatar-webgl-canvas');
  const THREE = window.THREE;

  let scene, camera, renderer, turntable, rigParts;
  let yaw = -0.45;
  let pitch = 0.14;
  let autoSpin = true;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  if (THREE && canvas) {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(235, 265);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 235 / 265, 0.1, 100);
    camera.position.set(0, 1.05, 6.9);
    camera.lookAt(0, 0.72, 0);

    // 3-Point Studio Lighting (Key Sun, Cool Rim Light, Warm Bounce)
    const ambient = new THREE.AmbientLight(0xffffff, 0.62);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(3.5, 5.5, 4.5);
    keyLight.castShadow = true;

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-4, 3, -3.5);

    scene.add(ambient, keyLight, rimLight);

    turntable = new THREE.Group();
    scene.add(turntable);

    // 3D Stone & Emerald Pedestal Disk
    const pedGeom = new THREE.CylinderGeometry(1.35, 1.5, 0.22, 24);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 });
    const pedestal = new THREE.Mesh(pedGeom, pedMat);
    pedestal.position.y = -0.88;
    pedestal.receiveShadow = true;

    const ringGeom = new THREE.TorusGeometry(1.38, 0.04, 12, 32);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.6 });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.77;

    turntable.add(pedestal, ring);

    const rebuildRig = () => {
      if (rigParts?.root) turntable.remove(rigParts.root);
      rigParts = buildThreeCharacter(THREE, draftAvatar);
      turntable.add(rigParts.root);
    };
    rebuildRig();

    // Pointer Drag Orbit Controls
    const viewport = document.getElementById('avatar-3d-viewport');
    viewport?.addEventListener('pointerdown', (e) => {
      isDragging = true;
      autoSpin = false;
      const spinLink = document.getElementById('toggle-360-spin');
      if (spinLink) spinLink.textContent = 'Auto-Spin';
      prevX = e.clientX;
      prevY = e.clientY;
      viewport.setPointerCapture(e.pointerId);
    });
    viewport?.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      yaw += dx * 0.015;
      pitch = Math.max(-0.45, Math.min(0.55, pitch + dy * 0.01));
    });
    viewport?.addEventListener('pointerup', () => {
      isDragging = false;
    });

    // Real-Time 60fps Pose & Turntable Animation Loop
    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoSpin && !isDragging) {
        yaw += 0.008;
      }
      turntable.rotation.y = yaw;
      turntable.rotation.x = pitch;

      if (rigParts) {
        const pose = draftAvatar.pose || 'IDLE';
        // Reset joints before applying pose
        rigParts.root.position.y = 0;
        rigParts.headPivot.rotation.set(0, 0, 0);
        rigParts.leftArm.rotation.set(0, 0, 0);
        rigParts.rightArm.rotation.set(0, 0, 0);
        rigParts.leftLeg.rotation.set(0, 0, 0);
        rigParts.rightLeg.rotation.set(0, 0, 0);

        if (pose === 'IDLE') {
          rigParts.leftArm.rotation.x = Math.sin(t * 2.4) * 0.1;
          rigParts.rightArm.rotation.x = -Math.sin(t * 2.4) * 0.1;
          rigParts.headPivot.rotation.y = Math.sin(t * 1.4) * 0.12;
        } else if (pose === 'WAVE') {
          rigParts.leftArm.rotation.z = -2.6 + Math.sin(t * 7) * 0.35;
          rigParts.headPivot.rotation.z = Math.sin(t * 3.5) * 0.1;
        } else if (pose === 'BATTLE') {
          rigParts.rightArm.rotation.x = -1.2 + Math.sin(t * 6.5) * 0.95;
          rigParts.leftArm.rotation.x = 0.45;
          rigParts.leftLeg.rotation.x = -0.32;
          rigParts.rightLeg.rotation.x = 0.32;
        } else if (pose === 'VICTORY') {
          const hop = Math.abs(Math.sin(t * 5.2)) * 0.36;
          rigParts.root.position.y = hop;
          rigParts.leftArm.rotation.z = -2.75;
          rigParts.rightArm.rotation.z = 2.75;
          rigParts.leftLeg.rotation.x = Math.sin(t * 5.2) * 0.25;
          rigParts.rightLeg.rotation.x = -Math.sin(t * 5.2) * 0.25;
        }

        if (rigParts.capePivot) {
          rigParts.capePivot.rotation.x = 0.22 + Math.sin(t * 3) * 0.1;
        }
        if (rigParts.petPivot) {
          rigParts.petPivot.position.y = -0.52 + Math.abs(Math.sin(t * 3.4)) * 0.14;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    // Expose rebuild callback
    container._rebuild3DRig = rebuildRig;
  }

  const refreshStage = () => {
    if (container._rebuild3DRig) container._rebuild3DRig();
    document.querySelectorAll('.pose-pill-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.pose === draftAvatar.pose);
    });
  };

  document.getElementById('toggle-360-spin')?.addEventListener('click', (e) => {
    e.preventDefault();
    autoSpin = !autoSpin;
    e.target.textContent = autoSpin ? 'Pause Spin' : 'Auto-Spin';
  });

  document.getElementById('btn-reset-3d')?.addEventListener('click', () => {
    autoSpin = false;
    const spinLink = document.getElementById('toggle-360-spin');
    if (spinLink) spinLink.textContent = 'Auto-Spin';
    yaw = 0;
    pitch = 0.1;
  });

  const poseBar = document.getElementById('pose-pill-bar');
  if (poseBar) {
    const poseIcons = { IDLE: '🧍 Hero Stance', WAVE: '👋 Wave', BATTLE: '⚔️ Slash', VICTORY: '🎉 Jump' };
    Object.keys(AVATAR_OPTIONS.pose).forEach(poseKey => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pose-pill-btn ${draftAvatar.pose === poseKey ? 'active' : ''}`;
      btn.dataset.pose = poseKey;
      btn.textContent = poseIcons[poseKey] || poseKey;
      btn.addEventListener('click', () => {
        draftAvatar.pose = poseKey;
        refreshStage();
      });
      poseBar.appendChild(btn);
    });
  }

  const grid = document.getElementById('avatar-select-grid');
  ['skin', 'helmet', 'cape', 'item', 'pet'].forEach(trait => {
    const group = document.createElement('div');
    group.className = 'avatar-trait-group';
    const label = document.createElement('label');
    label.textContent = trait.toUpperCase();
    const select = document.createElement('select');
    select.dataset.trait = trait;

    Object.entries(AVATAR_OPTIONS[trait]).forEach(([key, cfg]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = cfg.label;
      if (draftAvatar[trait] === key) opt.selected = true;
      select.appendChild(opt);
    });

    select.addEventListener('change', (e) => {
      draftAvatar[trait] = e.target.value;
      refreshStage();
    });

    group.append(label, select);
    grid.appendChild(group);
  });

  document.getElementById('btn-random-avatar')?.addEventListener('click', () => {
    ['skin', 'helmet', 'cape', 'item', 'pet', 'pose'].forEach(trait => {
      const keys = Object.keys(AVATAR_OPTIONS[trait]);
      draftAvatar[trait] = keys[Math.floor(Math.random() * keys.length)];
      const sel = grid.querySelector(`select[data-trait="${trait}"]`);
      if (sel) sel.value = draftAvatar[trait];
    });
    refreshStage();
  });

  document.getElementById('btn-save-avatar')?.addEventListener('click', async () => {
    const username = store.getState().currentUser;
    if (!username) {
      if (showToast) showToast('AuthenticationException', isBm() ? 'Sila log masuk dahulu!' : 'Sign in first to save your avatar!', 'error');
      return;
    }
    store.setState({ avatar: { ...draftAvatar } });
    const res = await apiAdapter.saveAvatar(username, draftAvatar);
    if (res && res.status === 'ERROR') {
      if (showToast) showToast(res.exceptionType || 'Error', res.message, 'error');
    } else if (showToast) {
      showToast(
        isBm() ? 'Watak Disimpan!' : 'Avatar Equipped!',
        isBm() ? 'Penampilan 3D anda telah dikemas kini.' : 'Your 3D WebGL cadet gear & pose are saved!',
        'success'
      );
    }
  });

  store.subscribe('avatar', (latest) => {
    if (latest) {
      draftAvatar = { ...draftAvatar, ...latest };
      ['skin', 'helmet', 'cape', 'item', 'pet'].forEach(trait => {
        const sel = grid.querySelector(`select[data-trait="${trait}"]`);
        if (sel && draftAvatar[trait]) sel.value = draftAvatar[trait];
      });
      refreshStage();
    }
  });
}