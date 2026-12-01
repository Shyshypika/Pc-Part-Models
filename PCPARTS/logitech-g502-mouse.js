// PCPARTS/logitech-g502-mouse.js — Logitech G502 HERO Gaming Mouse Module (Three.js r147)

window.createLogitechG502Mouse = function (options = {}) {
  const isWhite = options.color === 'white';
  const mouseGroup = new THREE.Group();
  mouseGroup.name = 'Logitech_G502_HERO_Mouse';

  const rgbMaterials = [];

  // Materials
  const matteShellMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf1f5f9 : 0x171a20,
    roughness: 0.44,
    metalness: 0.14,
  });

  const glossAccentMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xcbd5e1 : 0x0c0e12,
    roughness: 0.18,
    metalness: 0.65,
  });

  const rubberGripMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0x94a3b8 : 0x111317,
    roughness: 0.85,
    metalness: 0.05,
  });

  const wheelMetalMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.28,
    metalness: 0.88,
  });

  const gLogoRgbMat = new THREE.MeshStandardMaterial({
    color: 0x00b8fc,
    emissive: 0x00b8fc,
    emissiveIntensity: 1.75,
    roughness: 0.25,
  });
  rgbMaterials.push(gLogoRgbMat);

  const dpiLedMat = new THREE.MeshStandardMaterial({
    color: 0x00b8fc,
    emissive: 0x00b8fc,
    emissiveIntensity: 1.6,
    roughness: 0.25,
  });
  rgbMaterials.push(dpiLedMat);

  // Dimensions (Real G502 HERO: 13.2cm L x 7.5cm W x 4.0cm H)
  // Front points toward -Z, palm rest toward +Z, thumb wing on -X
  const basePlateMat = new THREE.MeshStandardMaterial({
    color: 0x090b0e,
    roughness: 0.5,
    metalness: 0.3,
  });

  // 1. Flared Ergonomic Base Chassis & Thumb Wing (sits at y = 0)
  const baseShape = new THREE.Shape();
  // Start front-right, sweep along right side, around palm, out to thumb wing, back to front-left
  baseShape.moveTo(0.025, -0.062);
  baseShape.quadraticCurveTo(0.031, -0.020, 0.030, 0.028);
  baseShape.quadraticCurveTo(0.024, 0.062, -0.004, 0.064);
  baseShape.quadraticCurveTo(-0.028, 0.060, -0.032, 0.032);
  // Signature G502 flared thumb rest wing (-X)
  baseShape.quadraticCurveTo(-0.045, 0.022, -0.044, 0.004);
  baseShape.quadraticCurveTo(-0.040, -0.014, -0.029, -0.026);
  baseShape.lineTo(-0.024, -0.062);
  baseShape.quadraticCurveTo(0, -0.066, 0.025, -0.062);

  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.0012,
    bevelThickness: 0.0012,
  });
  baseGeo.rotateX(Math.PI / 2);

  const baseMesh = new THREE.Mesh(baseGeo, basePlateMat);
  baseMesh.position.y = 0.0065;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  mouseGroup.add(baseMesh);

  // Flared Thumb Wing Skirt Deck
  const thumbWing = new THREE.Mesh(baseGeo, rubberGripMat);
  thumbWing.scale.set(0.98, 1.1, 0.98);
  thumbWing.position.y = 0.011;
  thumbWing.castShadow = true;
  mouseGroup.add(thumbWing);

  // 2. Main Sculpted Ergonomic Palm Hump
  const palmGeo = new THREE.SphereGeometry(0.030, 28, 20);
  palmGeo.scale(0.96, 0.68, 1.72);
  const palmHump = new THREE.Mesh(palmGeo, matteShellMat);
  palmHump.position.set(-0.002, 0.020, 0.014);
  palmHump.rotation.x = 0.08;
  palmHump.castShadow = true;
  palmHump.receiveShadow = true;
  mouseGroup.add(palmHump);

  // Glossy Black V-Trim Ribbon separating Palm Shell from Click Paddles
  const glossBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.016, 0.014),
    glossAccentMat
  );
  glossBand.position.set(-0.001, 0.027, -0.004);
  glossBand.rotation.x = 0.18;
  glossBand.rotation.y = -0.12;
  mouseGroup.add(glossBand);

  // 3. Illuminated Logitech "G" Emblem on Top-Right Palm Rest
  const gCanvas = document.createElement('canvas');
  gCanvas.width = 128;
  gCanvas.height = 128;
  const gCtx = gCanvas.getContext('2d');
  gCtx.clearRect(0, 0, 128, 128);
  gCtx.strokeStyle = '#ffffff';
  gCtx.lineWidth = 16;
  gCtx.lineCap = 'butt';
  gCtx.beginPath();
  gCtx.arc(64, 64, 38, -0.35, Math.PI * 1.65);
  gCtx.stroke();
  gCtx.fillStyle = '#ffffff';
  gCtx.fillRect(64, 56, 38, 16);

  const gTex = new THREE.CanvasTexture(gCanvas);
  const gLogoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.014, 0.014),
    new THREE.MeshBasicMaterial({
      map: gTex,
      color: 0x00b8fc,
      transparent: true,
      depthWrite: false,
    })
  );
  gLogoPlane.rotation.x = -Math.PI / 2 + 0.24;
  gLogoPlane.rotation.z = -0.15;
  gLogoPlane.position.set(0.006, 0.0365, 0.026);
  mouseGroup.add(gLogoPlane);
  mouseGroup.userData.gLogoPlane = gLogoPlane;

  // 4. Split Left & Right Primary Click Paddles (Aggressive Angular G502 Geometry)
  // Left Click Paddle (-X, slightly longer & higher)
  const leftPaddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.007, 0.056),
    matteShellMat
  );
  leftPaddle.position.set(-0.013, 0.024, -0.035);
  leftPaddle.rotation.x = 0.26;
  leftPaddle.rotation.z = 0.06;
  leftPaddle.castShadow = true;
  mouseGroup.add(leftPaddle);

  // Right Click Paddle (+X)
  const rightPaddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.023, 0.007, 0.054),
    matteShellMat
  );
  rightPaddle.position.set(0.014, 0.022, -0.034);
  rightPaddle.rotation.x = 0.28;
  rightPaddle.rotation.z = -0.08;
  rightPaddle.castShadow = true;
  mouseGroup.add(rightPaddle);

  // 5. Dual-Mode Notched Metal Hyper-Fast Scroll Wheel & Mode-Shift Center Island
  const centerBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.013, 0.015, 0.056),
    glossAccentMat
  );
  centerBridge.position.set(0.0005, 0.023, -0.030);
  centerBridge.rotation.x = 0.24;
  mouseGroup.add(centerBridge);

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0.0005, 0.030, -0.038);

  const wheelCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0082, 0.0082, 0.0072, 24),
    wheelMetalMat
  );
  wheelCore.rotation.z = Math.PI / 2;
  wheelCore.castShadow = true;
  wheelGroup.add(wheelCore);

  // Knurled wheel ridges
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.0076, 0.0012, 0.0012),
      basePlateMat
    );
    ridge.position.set(0, Math.sin(a) * 0.0082, Math.cos(a) * 0.0082);
    ridge.rotation.x = -a;
    wheelGroup.add(ridge);
  }
  mouseGroup.add(wheelGroup);

  // Wheel Mode-Shift & Profile Buttons behind scroll wheel
  [-0.022, -0.012].forEach((bz, i) => {
    const topBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0075, 0.0045, i === 0 ? 0.0075 : 0.0065),
      matteShellMat
    );
    topBtn.position.set(0.0005, 0.032 - i * 0.0005, bz);
    topBtn.rotation.x = 0.16;
    mouseGroup.add(topBtn);
  });

  // 6. Left-Edge DPI Up / DPI Down Buttons + 3 Glowing Cyan DPI Bars
  [-0.044, -0.026].forEach((dz) => {
    const dpiBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0045, 0.004, 0.014),
      glossAccentMat
    );
    dpiBtn.position.set(-0.0245, 0.023, dz);
    dpiBtn.rotation.x = 0.25;
    mouseGroup.add(dpiBtn);
  });

  // 3 Diagonal Cyan DPI Indicator LED Bars on Left Shoulder
  [-0.006, 0, 0.006].forEach((lz, idx) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.0022, 0.0018, 0.0038),
      dpiLedMat
    );
    bar.position.set(-0.0265, 0.0255 - idx * 0.0008, -0.006 + lz);
    bar.rotation.y = 0.22;
    bar.rotation.z = 0.35;
    mouseGroup.add(bar);
  });

  // 7. Left-Side Thumb Macro Buttons + Forward Sniper Aim Button
  // Two upper thumb buttons (G4 / G5)
  [-0.008, 0.010].forEach((tz) => {
    const thumbBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0038, 0.0048, 0.015),
      glossAccentMat
    );
    thumbBtn.position.set(-0.031, 0.0185, tz);
    thumbBtn.rotation.z = 0.25;
    mouseGroup.add(thumbBtn);
  });

  // Forward-angled Sniper Thumb Shift Button
  const sniperBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.0055, 0.0055, 0.013),
    matteShellMat
  );
  sniperBtn.position.set(-0.0345, 0.0135, -0.016);
  sniperBtn.rotation.y = 0.32;
  sniperBtn.rotation.z = 0.28;
  mouseGroup.add(sniperBtn);

  // 8. Front Strain-Relief Collar & Braided Cable
  const strainCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0024, 0.0032, 0.014, 14),
    basePlateMat
  );
  strainCollar.rotation.x = Math.PI / 2 - 0.06;
  strainCollar.position.set(-0.004, 0.010, -0.067);
  mouseGroup.add(strainCollar);

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.004, 0.009, -0.073),
    new THREE.Vector3(-0.008, 0.0035, -0.115),
    new THREE.Vector3(-0.018, 0.0022, -0.195),
    new THREE.Vector3(-0.022, 0.0020, -0.320),
  ]);
  const mouseCable = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 24, 0.0017, 6, false),
    basePlateMat
  );
  mouseCable.castShadow = true;
  mouseGroup.add(mouseCable);

  // Sync LIGHTSYNC RGB ("G" Logo + 3 DPI Bars) with System RGB
  mouseGroup.setRGB = (color, mode) => {
    rgbMaterials.forEach((mat) => {
      if (mode === 'off') {
        mat.emissiveIntensity = 0;
        mat.color.setHex(0x1f242d);
      } else {
        mat.color.copy(color);
        mat.emissive.copy(color);
        mat.emissiveIntensity = 1.75;
      }
    });

    if (gLogoPlane && gLogoPlane.material) {
      if (mode === 'off') {
        gLogoPlane.material.color.setHex(0x2a303c);
      } else {
        gLogoPlane.material.color.copy(color);
      }
    }
  };

  return mouseGroup;
};