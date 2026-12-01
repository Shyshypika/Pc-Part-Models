// PCPARTS/corsair-k65-keyboard.js — Corsair K65 Plus Wireless 75% RGB Keyboard Module (Three.js r147)

window.createCorsairK65Keyboard = function (options = {}) {
  const isWhite = options.color === 'white';
  const kbGroup = new THREE.Group();
  kbGroup.name = 'Corsair_K65_Plus_Keyboard';

  const rgbStripMaterials = [];

  // Dimensions (compact 75% layout: 32.0cm W x 13.6cm D)
  const kbW = 0.320;
  const kbD = 0.136;
  const frontH = 0.014;
  const rearH = 0.025;
  const tiltAngle = Math.atan2(rearH - frontH, kbD);

  // Materials
  const frameMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe5e7eb : 0x1a1d23,
    roughness: isWhite ? 0.42 : 0.45,
    metalness: 0.35,
  });

  const subPlateMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf8fafc : 0x111317,
    roughness: 0.5,
    metalness: 0.2,
  });

  const knobMetalMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xd1d5db : 0x9ca3af,
    roughness: 0.24,
    metalness: 0.9,
  });

  const sideLedMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.6,
    roughness: 0.25,
  });
  rgbStripMaterials.push(sideLedMat);

  // 1. Angled Wedge Chassis (sits flat at y = 0)
  const chassisGroup = new THREE.Group();
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(kbW, 0.006, kbD),
    frameMat
  );
  basePlate.position.set(0, 0.003, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  chassisGroup.add(basePlate);

  // Flip-out rear feet
  [-kbW * 0.38, kbW * 0.38].forEach((fx) => {
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.009, 0.018),
      subPlateMat
    );
    foot.position.set(fx, 0.0045, -kbD * 0.36);
    chassisGroup.add(foot);
  });

  // Top angled deck housing
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, (frontH + rearH) * 0.5 - 0.001, 0);
  deckGroup.rotation.x = tiltAngle;

  const mainHousing = new THREE.Mesh(
    new THREE.BoxGeometry(kbW, 0.013, kbD),
    frameMat
  );
  mainHousing.castShadow = true;
  mainHousing.receiveShadow = true;
  deckGroup.add(mainHousing);

  // Recessed white/dark switch plate under keycaps
  const switchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(kbW - 0.012, 0.002, kbD - 0.012),
    subPlateMat
  );
  switchPlate.position.y = 0.0068;
  deckGroup.add(switchPlate);

  // Left-edge vertical LED status bar (matching Corsair K65 Plus left edge)
  const leftStatusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.0022, 0.003, 0.015),
    sideLedMat
  );
  leftStatusLed.position.set(-kbW / 2 + 0.003, 0.0066, -kbD / 2 + 0.014);
  deckGroup.add(leftStatusLed);

  // 3 Status Indicator LEDs above Right Arrow key
  [-0.004, 0, 0.004].forEach((lz) => {
    const dot = new THREE.Mesh(
      new THREE.BoxGeometry(0.0032, 0.0015, 0.0014),
      sideLedMat
    );
    dot.position.set(kbW / 2 - 0.013, 0.0072, 0.032 + lz);
    deckGroup.add(dot);
  });

  // 2. Top-Right Brushed Aluminum Rotary Volume Dial
  const knobGroup = new THREE.Group();
  knobGroup.position.set(kbW / 2 - 0.016, 0.0095, -kbD / 2 + 0.014);

  const knobBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0098, 0.0102, 0.003, 28),
    subPlateMat
  );
  knobGroup.add(knobBezel);

  const knobCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0085, 0.0088, 0.0075, 32),
    knobMetalMat
  );
  knobCap.position.y = 0.0045;
  knobCap.castShadow = true;
  knobGroup.add(knobCap);

  deckGroup.add(knobGroup);

  // 3. Helper to Create Keycap with Crisp Legend Texture
  const makeKeycapTexture = (label, isEscLogo = false) => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#f8fafc' : '#232730';
    ctx.fillRect(0, 0, 128, 128);

    // Subtle top dish highlight
    ctx.strokeStyle = isWhite ? 'rgba(203, 213, 225, 0.65)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 108, 108);

    if (isEscLogo) {
      // Corsair Sails Emblem on ESC key
      ctx.fillStyle = isWhite ? '#0f172a' : '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(42, 86);
      ctx.quadraticCurveTo(36, 56, 54, 34);
      ctx.quadraticCurveTo(50, 62, 56, 86);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(58, 86);
      ctx.quadraticCurveTo(54, 48, 76, 26);
      ctx.quadraticCurveTo(70, 58, 74, 86);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(76, 86);
      ctx.quadraticCurveTo(74, 56, 92, 40);
      ctx.quadraticCurveTo(86, 64, 88, 86);
      ctx.closePath();
      ctx.fill();
    } else if (label) {
      ctx.fillStyle = isWhite ? '#334155' : '#e2e8f0';
      ctx.font = label.length > 2 ? 'bold 20px sans-serif' : 'bold 30px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(label, 22, 22);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  };

  const capSideMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf1f5f9 : 0x1e222a,
    roughness: 0.52,
    metalness: 0.05,
  });

  // 4. 75% Key Matrix (6 rows matching Corsair K65 Plus Wireless)
  const unitW = 0.0176;
  const gap = 0.0018;
  const rowPitchZ = 0.0196;
  const startX = -kbW / 2 + 0.009;
  const startZ = -kbD / 2 + 0.014;

  const rows = [
    // Row 0: Function Row (ESC .. DEL + Rotary Dial on far right)
    [
      { w: 1, l: 'ESC', esc: true }, { w: 1, l: 'F1' }, { w: 1, l: 'F2' }, { w: 1, l: 'F3' },
      { w: 1, l: 'F4' }, { w: 1, l: 'F5' }, { w: 1, l: 'F6' }, { w: 1, l: 'F7' },
      { w: 1, l: 'F8' }, { w: 1, l: 'F9' }, { w: 1, l: 'F10' }, { w: 1, l: 'F11' },
      { w: 1, l: 'F12' }, { w: 1, l: 'PRT' }, { w: 1, l: 'DEL' }
    ],
    // Row 1: Number Row + HOME
    [
      { w: 1, l: '~' }, { w: 1, l: '1' }, { w: 1, l: '2' }, { w: 1, l: '3' },
      { w: 1, l: '4' }, { w: 1, l: '5' }, { w: 1, l: '6' }, { w: 1, l: '7' },
      { w: 1, l: '8' }, { w: 1, l: '9' }, { w: 1, l: '0' }, { w: 1, l: '-' },
      { w: 1, l: '=' }, { w: 2, l: 'BACK' }, { w: 1, l: 'HOME' }
    ],
    // Row 2: QWERTY Row + PGUP
    [
      { w: 1.5, l: 'TAB' }, { w: 1, l: 'Q' }, { w: 1, l: 'W' }, { w: 1, l: 'E' },
      { w: 1, l: 'R' }, { w: 1, l: 'T' }, { w: 1, l: 'Y' }, { w: 1, l: 'U' },
      { w: 1, l: 'I' }, { w: 1, l: 'O' }, { w: 1, l: 'P' }, { w: 1, l: '[' },
      { w: 1, l: ']' }, { w: 1.5, l: '\\' }, { w: 1, l: 'PGUP' }
    ],
    // Row 3: Home Row + PGDN
    [
      { w: 1.75, l: 'CAPS' }, { w: 1, l: 'A' }, { w: 1, l: 'S' }, { w: 1, l: 'D' },
      { w: 1, l: 'F' }, { w: 1, l: 'G' }, { w: 1, l: 'H' }, { w: 1, l: 'J' },
      { w: 1, l: 'K' }, { w: 1, l: 'L' }, { w: 1, l: ';' }, { w: 1, l: '\'' },
      { w: 2.25, l: 'ENTER' }, { w: 1, l: 'PGDN' }
    ],
    // Row 4: Shift Row + Up Arrow
    [
      { w: 2.25, l: 'SHIFT' }, { w: 1, l: 'Z' }, { w: 1, l: 'X' }, { w: 1, l: 'C' },
      { w: 1, l: 'V' }, { w: 1, l: 'B' }, { w: 1, l: 'N' }, { w: 1, l: 'M' },
      { w: 1, l: ',' }, { w: 1, l: '.' }, { w: 1, l: '/' }, { w: 1.75, l: 'SHIFT' },
      { w: 1, l: '▲' }
    ],
    // Row 5: Bottom Modifiers + 6.25u Spacebar + Arrow Cluster
    [
      { w: 1.25, l: 'CTRL' }, { w: 1.25, l: 'WIN' }, { w: 1.25, l: 'ALT' },
      { w: 6.25, l: '' },
      { w: 1, l: 'ALT' }, { w: 1, l: 'FN' }, { w: 1, l: 'CTRL' },
      { w: 1, l: '◄' }, { w: 1, l: '▼' }, { w: 1, l: '►' }
    ]
  ];

  // Create per-column RGB underglow strips so rainbow mode sweeps across the keys
  const numStrips = 16;
  const stripMats = [];
  for (let s = 0; s < numStrips; s++) {
    const hue = s / numStrips;
    const c = new THREE.Color().setHSL(hue, 0.95, 0.55);
    const sMat = new THREE.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: 1.8,
      roughness: 0.25,
    });
    stripMats.push(sMat);

    const stripW = (kbW - 0.016) / numStrips;
    const stripMesh = new THREE.Mesh(
      new THREE.BoxGeometry(stripW, 0.0018, kbD - 0.016),
      sMat
    );
    stripMesh.position.set(
      -kbW / 2 + 0.008 + stripW * (s + 0.5),
      0.0076,
      0
    );
    deckGroup.add(stripMesh);
  }

  // Place sculpted keycaps over the RGB switch plate
  rows.forEach((rowKeys, rIdx) => {
    let cursorX = startX;
    const zPos = startZ + rIdx * rowPitchZ;

    rowKeys.forEach((k) => {
      const w = k.w * unitW + (k.w - 1) * gap;
      const d = 0.0166;
      const h = 0.0068;

      const topTex = makeKeycapTexture(k.l, !!k.esc);
      const topMat = new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.48,
        metalness: 0.05,
      });

      const keyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        [capSideMat, capSideMat, topMat, capSideMat, capSideMat, capSideMat]
      );
      keyMesh.position.set(cursorX + w / 2, 0.0112, zPos);
      keyMesh.castShadow = true;
      keyMesh.receiveShadow = true;
      deckGroup.add(keyMesh);

      cursorX += w + gap;
    });
  });

  chassisGroup.add(deckGroup);
  kbGroup.add(chassisGroup);

  // Sync Per-Key RGB with System RGB
  kbGroup.setRGB = (color, mode, baseHue = 0.55) => {
    rgbStripMaterials.forEach((mat) => {
      if (mode === 'off') {
        mat.emissiveIntensity = 0;
        mat.color.setHex(0x1f242d);
      } else {
        mat.color.copy(color);
        mat.emissive.copy(color);
        mat.emissiveIntensity = 1.6;
      }
    });

    stripMats.forEach((mat, idx) => {
      if (mode === 'off') {
        mat.emissiveIntensity = 0;
        mat.color.setHex(0x1e222a);
      } else if (mode === 'rainbow') {
        const c = new THREE.Color().setHSL((baseHue + idx / stripMats.length) % 1, 0.95, 0.55);
        mat.color.copy(c);
        mat.emissive.copy(c);
        mat.emissiveIntensity = 1.85;
      } else {
        mat.color.copy(color);
        mat.emissive.copy(color);
        mat.emissiveIntensity = 1.75;
      }
    });
  };

  return kbGroup;
};