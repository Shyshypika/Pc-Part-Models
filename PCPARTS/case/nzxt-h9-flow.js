// PCPARTS/nzxt-h9-flow.js — NZXT H9 Flow (2025) Dual-Chamber Mid-Tower Case (Full Combined Module + setRGB)

function createPerforatedMeshTextures(repeatX = 12, repeatY = 20, isWhite = false) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const alphaCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');

  colorCanvas.width = alphaCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = alphaCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const aCtx = alphaCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = isWhite ? '#e8eaee' : '#18191c';
  cCtx.fillRect(0, 0, size, size);

  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#d0d0d0';
  bCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const stepX = size / cols;
  const stepY = size / rows;
  const radius = stepX * 0.31;

  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const offsetX = (y % 2) * (stepX * 0.5);
      const cx = x * stepX + offsetX;
      const cy = y * stepY;

      aCtx.fillStyle = '#000000';
      aCtx.beginPath();
      aCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      aCtx.fill();

      cCtx.fillStyle = isWhite ? '#b0b5be' : '#08080a';
      cCtx.beginPath();
      cCtx.arc(cx, cy, radius * 1.05, 0, Math.PI * 2);
      cCtx.fill();

      const grad = bCtx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.25);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(1, '#d0d0d0');
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const setupTex = (canvas, isSRGB = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: setupTex(colorCanvas, true),
    alphaMap: setupTex(alphaCanvas, false),
    bumpMap: setupTex(bumpCanvas, false),
  };
}

function createNZXTLogoTexture(bgColor = '#141518', textColor = '#c8ccd4') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = textColor;
  ctx.font = '700 58px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = '18px';
  }
  ctx.fillText('NZXT', canvas.width / 2 + 8, canvas.height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function extrudeCutoutPanel(outerW, outerH, holesList, depth, material) {
  const hw = outerW / 2;
  const hh = outerH / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  holesList.forEach(([hx, hy, holeW, holeH]) => {
    const hole = new THREE.Path();
    const hhw = holeW / 2;
    const hhh = holeH / 2;
    hole.moveTo(hx - hhw, hy - hhh);
    hole.lineTo(hx + hhw, hy - hhh);
    hole.lineTo(hx + hhw, hy + hhh);
    hole.lineTo(hx - hhw, hy + hhh);
    hole.closePath();
    shape.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

window.createNZXTH9Flow = function (options = {}) {
  const isWhite = options.color === 'white';

  const W = 0.290;
  const H = 0.495;
  const D = 0.466;
  const footH = 0.022;
  const bodyH = H - footH;
  const panelT = 0.004;
  const chamberSplitX = -0.025;

  const caseGroup = new THREE.Group();
  caseGroup.name = 'NZXT_H9_Flow_2025';

  // --- Materials ---
  const primaryMetal = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xeef0f3 : 0x151619,
    roughness: 0.48,
    metalness: 0.65,
  });

  const darkAccentMetal = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xd5d8de : 0x0d0e10,
    roughness: 0.55,
    metalness: 0.7,
  });

  const cableBarMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf5f7fa : 0x1e2025,
    roughness: 0.35,
    metalness: 0.4,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isWhite ? 0xffffff : 0xd8e2ec,
    transparent: true,
    opacity: isWhite ? 0.22 : 0.32,
    roughness: 0.06,
    metalness: 0.05,
    ior: 1.52,
    reflectivity: 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const glassEdgeMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xcfd6dd : 0x1b242c,
    roughness: 0.2,
    metalness: 0.1,
  });

  const topMeshTex = createPerforatedMeshTextures(14, 22, isWhite);
  const topMeshMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe8eaee : 0x18191c,
    map: topMeshTex.map,
    alphaMap: topMeshTex.alphaMap,
    bumpMap: topMeshTex.bumpMap,
    bumpScale: 0.0012,
    alphaTest: 0.45,
    roughness: 0.5,
    metalness: 0.75,
    side: THREE.DoubleSide,
  });

  const sideMeshTex = createPerforatedMeshTextures(18, 26, isWhite);
  const sideMeshMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe8eaee : 0x18191c,
    map: sideMeshTex.map,
    alphaMap: sideMeshTex.alphaMap,
    bumpMap: sideMeshTex.bumpMap,
    bumpScale: 0.0012,
    alphaTest: 0.45,
    roughness: 0.5,
    metalness: 0.75,
    side: THREE.DoubleSide,
  });

  const floorMeshTex = createPerforatedMeshTextures(8, 20, isWhite);
  const floorMeshMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe8eaee : 0x18191c,
    map: floorMeshTex.map,
    alphaMap: floorMeshTex.alphaMap,
    bumpMap: floorMeshTex.bumpMap,
    bumpScale: 0.0012,
    alphaTest: 0.45,
    roughness: 0.5,
    metalness: 0.7,
    side: THREE.DoubleSide,
  });

  // 1. Feet
  const footGeo = new THREE.BoxGeometry(0.036, footH, 0.075);
  const footPositions = [
    [-W / 2 + 0.028, footH / 2, D / 2 - 0.055],
    [W / 2 - 0.028, footH / 2, D / 2 - 0.055],
    [-W / 2 + 0.028, footH / 2, -D / 2 + 0.055],
    [W / 2 - 0.028, footH / 2, -D / 2 + 0.055],
  ];
  footPositions.forEach(([fx, fy, fz]) => {
    const foot = new THREE.Mesh(footGeo, darkAccentMetal);
    foot.position.set(fx, fy, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    caseGroup.add(foot);
  });

  const chassis = new THREE.Group();
  chassis.position.y = footH;
  caseGroup.add(chassis);

  // 2. Bottom Floor, Recessed 3-Bay Intake Tray, Angled Ramp & NZXT Bezel
  const skirtH = 0.032;
  const psuDeckW = W / 2 + chamberSplitX;
  const psuDeck = new THREE.Mesh(new THREE.BoxGeometry(psuDeckW, skirtH, D), primaryMetal);
  psuDeck.position.set(-W / 2 + psuDeckW / 2, skirtH / 2, 0);
  psuDeck.receiveShadow = true;
  chassis.add(psuDeck);

  // Lower base pan beneath the 3-bay recessed intake floor
  const lowerPan = new THREE.Mesh(new THREE.BoxGeometry(W, 0.008, D), primaryMetal);
  lowerPan.position.set(0, 0.004, 0);
  lowerPan.receiveShadow = true;
  chassis.add(lowerPan);

  // Left & rear skirt walls enclosing the bottom chamber
  const leftSkirtWall = new THREE.Mesh(new THREE.BoxGeometry(0.008, skirtH, D), primaryMetal);
  leftSkirtWall.position.set(W / 2 - 0.004, skirtH / 2, 0);
  chassis.add(leftSkirtWall);

  const rearSkirtWall = new THREE.Mesh(new THREE.BoxGeometry(W, skirtH, 0.008), primaryMetal);
  rearSkirtWall.position.set(0, skirtH / 2, -D / 2 + 0.004);
  chassis.add(rearSkirtWall);

  // Front lower bezel with NZXT branding & corner rivets
  const logoTex = createNZXTLogoTexture(
    isWhite ? '#eef0f3' : '#141518',
    isWhite ? '#4a5058' : '#b8bec8'
  );
  const frontBezelMat = [
    primaryMetal,
    primaryMetal,
    primaryMetal,
    primaryMetal,
    new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.45, metalness: 0.5 }),
    primaryMetal,
  ];
  const frontBottomBezel = new THREE.Mesh(new THREE.BoxGeometry(W, skirtH, 0.006), frontBezelMat);
  frontBottomBezel.position.set(0, skirtH / 2, D / 2 + 0.001);
  chassis.add(frontBottomBezel);

  [-W / 2 + 0.026, -W / 2 + 0.056].forEach((rx) => {
    const rivet = new THREE.Mesh(
      new THREE.SphereGeometry(0.0022, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x333a47, metalness: 0.8, roughness: 0.3 })
    );
    rivet.position.set(rx, skirtH / 2, D / 2 + 0.0042);
    chassis.add(rivet);
  });

  // 45° angled bottom shroud ramp along motherboard tray base
  const bottomRamp = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.005, D - 0.082), darkAccentMetal);
  bottomRamp.position.set(chamberSplitX + 0.011, skirtH + 0.003, -0.008);
  bottomRamp.rotation.z = -0.68;
  chassis.add(bottomRamp);

  // Recessed 3-bay perforated bottom intake mesh floor + 2 divider crossbars
  const bayW = 0.128;
  const bayD = D - 0.092;
  const bayCenterX = 0.062;
  const bottomVentFloor = new THREE.Mesh(new THREE.PlaneGeometry(bayW, bayD), floorMeshMat);
  bottomVentFloor.rotation.x = -Math.PI / 2;
  bottomVentFloor.position.set(bayCenterX, skirtH - 0.010, -0.010);
  chassis.add(bottomVentFloor);

  [-0.072, 0.052].forEach((barZ) => {
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.014, 0.006, 0.008), darkAccentMetal);
    crossBar.position.set(bayCenterX, skirtH - 0.007, barZ);
    chassis.add(crossBar);
  });

  // 3. Top Frame, Perforated Mesh & Front I/O
  const topPerimeterHeight = 0.026;
  const topY = bodyH - topPerimeterHeight / 2;

  const topFrontBar = new THREE.Mesh(new THREE.BoxGeometry(W, topPerimeterHeight, 0.028), primaryMetal);
  topFrontBar.position.set(0, topY, D / 2 - 0.014);
  chassis.add(topFrontBar);

  const topRearBar = new THREE.Mesh(new THREE.BoxGeometry(W, topPerimeterHeight, 0.028), primaryMetal);
  topRearBar.position.set(0, topY, -D / 2 + 0.014);
  chassis.add(topRearBar);

  const topLeftRail = new THREE.Mesh(new THREE.BoxGeometry(0.022, topPerimeterHeight, D - 0.056), primaryMetal);
  topLeftRail.position.set(W / 2 - 0.011, topY, 0);
  chassis.add(topLeftRail);

  const topRightRail = new THREE.Mesh(new THREE.BoxGeometry(0.022, topPerimeterHeight, D - 0.056), primaryMetal);
  topRightRail.position.set(-W / 2 + 0.011, topY, 0);
  chassis.add(topRightRail);

  const topVentPanel = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.044, D - 0.056), topMeshMat);
  topVentPanel.rotation.x = -Math.PI / 2;
  topVentPanel.position.set(0, bodyH - 0.002, 0);
  topVentPanel.castShadow = true;
  topVentPanel.receiveShadow = true;
  chassis.add(topVentPanel);

  const ioGroup = new THREE.Group();
  ioGroup.position.set(-W / 2 + 0.055, bodyH + 0.0005, D / 2 - 0.014);
  chassis.add(ioGroup);

  const pwrRing = new THREE.Mesh(
    new THREE.RingGeometry(0.0055, 0.0072, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  pwrRing.rotation.x = -Math.PI / 2;
  pwrRing.position.x = -0.028;
  ioGroup.add(pwrRing);

  const pwrBtn = new THREE.Mesh(new THREE.CircleGeometry(0.0052, 24), darkAccentMetal);
  pwrBtn.rotation.x = -Math.PI / 2;
  pwrBtn.position.set(-0.028, -0.0002, 0);
  ioGroup.add(pwrBtn);

  const portMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
  const usbC = new THREE.Mesh(new THREE.PlaneGeometry(0.0085, 0.003), portMat);
  usbC.rotation.x = -Math.PI / 2;
  usbC.position.x = -0.010;
  ioGroup.add(usbC);

  const usbA1 = new THREE.Mesh(new THREE.PlaneGeometry(0.013, 0.005), portMat);
  usbA1.rotation.x = -Math.PI / 2;
  usbA1.position.x = 0.006;
  ioGroup.add(usbA1);

  const usbA2 = new THREE.Mesh(new THREE.PlaneGeometry(0.013, 0.005), portMat);
  usbA2.rotation.x = -Math.PI / 2;
  usbA2.position.x = 0.023;
  ioGroup.add(usbA2);

  const audioJack = new THREE.Mesh(new THREE.CircleGeometry(0.0022, 16), portMat);
  audioJack.rotation.x = -Math.PI / 2;
  audioJack.position.x = 0.037;
  ioGroup.add(audioJack);

  // 4. Open-Frame Dual-Chamber Motherboard Tray, Cable Bar & Angled Corner Intake
  const glassH = bodyH - topPerimeterHeight - skirtH;
  const glassCenterY = skirtH + glassH / 2;
  const trayH = glassH - 0.014;
  const trayW = 0.256;

  const mbTrayHoles = [
    [-0.025,  0.055, 0.115, 0.105], // Large CPU cooler backplate cutout
    [ 0.068,  0.045, 0.034, 0.165], // Right vertical cable pass-through slot
    [-0.098,  0.045, 0.024, 0.165], // Left vertical routing slot
    [-0.015, -0.135, 0.150, 0.024], // Bottom shroud cable cutout
  ];
  const mbTray = extrudeCutoutPanel(trayW, trayH, mbTrayHoles, 0.004, primaryMetal);
  mbTray.rotation.y = Math.PI / 2;
  mbTray.position.set(chamberSplitX, glassCenterY + 0.003, -0.078);
  chassis.add(mbTray);

  const cableBarGroup = new THREE.Group();
  cableBarGroup.position.set(chamberSplitX + 0.014, glassCenterY + 0.003, 0.072);
  cableBarGroup.rotation.y = -0.22;
  chassis.add(cableBarGroup);

  const cableBarMesh = new THREE.Mesh(new THREE.BoxGeometry(0.006, trayH - 0.006, 0.064), cableBarMat);
  cableBarMesh.castShadow = true;
  cableBarMesh.receiveShadow = true;
  cableBarGroup.add(cableBarMesh);

  const barLogoTex = createNZXTLogoTexture(
    isWhite ? '#f5f7fa' : '#1e2025',
    isWhite ? '#7a828e' : '#8e96a4'
  );
  const barLogoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.055, 0.014),
    new THREE.MeshStandardMaterial({ map: barLogoTex, roughness: 0.4 })
  );
  barLogoPlane.rotation.y = Math.PI / 2;
  barLogoPlane.rotation.z = Math.PI / 2;
  barLogoPlane.position.set(0.0032, -0.09, 0);
  cableBarGroup.add(barLogoPlane);

  // Angled 45° side-wall intake shroud at front-right corner
  const sideFanBracket = new THREE.Mesh(new THREE.BoxGeometry(0.005, glassH - 0.008, 0.132), darkAccentMetal);
  sideFanBracket.position.set(chamberSplitX - 0.018, glassCenterY, 0.148);
  sideFanBracket.rotation.y = -0.40;
  chassis.add(sideFanBracket);

  // 5. Rear Panel (Dual-Chamber Wall + See-Through Perforated Rear Mesh + PCIe Slots)
  const rearZ = -D / 2 + 0.002;
  const rearChamberW = W / 2 + chamberSplitX;
  const rearChamberWall = new THREE.Mesh(new THREE.BoxGeometry(rearChamberW, bodyH - 0.048, 0.004), primaryMetal);
  rearChamberWall.position.set(-W / 2 + rearChamberW / 2, bodyH / 2, rearZ);
  chassis.add(rearChamberWall);

  const psuBracket = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.155, 0.006), darkAccentMetal);
  psuBracket.position.set(-W / 2 + 0.062, 0.145, rearZ - 0.001);
  chassis.add(psuBracket);

  // Rear top-left thumbscrew detail
  const thumbScrew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.008, 16),
    darkAccentMetal
  );
  thumbScrew.rotation.x = Math.PI / 2;
  thumbScrew.position.set(-W / 2 + 0.004, bodyH - 0.022, rearZ - 0.005);
  chassis.add(thumbScrew);

  // Rear left vertical frame post
  const rearLeftPost = new THREE.Mesh(new THREE.BoxGeometry(0.014, bodyH - 0.048, 0.006), primaryMetal);
  rearLeftPost.position.set(W / 2 - 0.007, bodyH / 2, rearZ);
  chassis.add(rearLeftPost);

  // Perforated rear exhaust & lower mesh wall
  const mainChamberW = W / 2 - chamberSplitX;
  const rearUpperMesh = new THREE.Mesh(new THREE.PlaneGeometry(mainChamberW - 0.012, 0.068), sideMeshMat);
  rearUpperMesh.position.set(chamberSplitX + mainChamberW / 2 - 0.004, bodyH - topPerimeterHeight - 0.034, rearZ);
  chassis.add(rearUpperMesh);

  const rearLowerMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.056, 0.195), sideMeshMat);
  rearLowerMesh.position.set(W / 2 - 0.040, skirtH + 0.098, rearZ);
  chassis.add(rearLowerMesh);

  const ioCutout = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.160, 0.006), darkAccentMetal);
  ioCutout.position.set(chamberSplitX + 0.028, bodyH - 0.125, rearZ - 0.001);
  chassis.add(ioCutout);

  const pcieSlotGeo = new THREE.BoxGeometry(0.104, 0.015, 0.005);
  for (let i = 0; i < 7; i++) {
    const slot = new THREE.Mesh(pcieSlotGeo, sideMeshMat);
    slot.position.set(chamberSplitX + 0.056, skirtH + 0.155 - i * 0.022, rearZ);
    chassis.add(slot);
  }

  // 6. Right-Side Perforated Steel Panel
  const rightSidePanel = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.008, bodyH - 0.048), sideMeshMat);
  rightSidePanel.rotation.y = -Math.PI / 2;
  rightSidePanel.position.set(-W / 2 + 0.002, bodyH / 2, 0);
  rightSidePanel.castShadow = true;
  rightSidePanel.receiveShadow = true;
  chassis.add(rightSidePanel);

  const rightTopBorder = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.018, D), primaryMetal);
  rightTopBorder.position.set(-W / 2 + 0.002, bodyH - 0.033, 0);
  chassis.add(rightTopBorder);

  const rightFrontBorder = new THREE.Mesh(new THREE.BoxGeometry(0.004, bodyH - 0.048, 0.018), primaryMetal);
  rightFrontBorder.position.set(-W / 2 + 0.002, bodyH / 2, D / 2 - 0.009);
  chassis.add(rightFrontBorder);

  const rightRearBorder = new THREE.Mesh(new THREE.BoxGeometry(0.004, bodyH - 0.048, 0.018), primaryMetal);
  rightRearBorder.position.set(-W / 2 + 0.002, bodyH / 2, -D / 2 + 0.009);
  chassis.add(rightRearBorder);

  // 7. Wrap-Around Tempered Glass
  const frontGlass = new THREE.Mesh(
    new THREE.BoxGeometry(W - panelT, glassH, panelT),
    [glassEdgeMat, glassEdgeMat, glassEdgeMat, glassEdgeMat, glassMat, glassMat]
  );
  frontGlass.position.set(-panelT / 2, glassCenterY, D / 2 - panelT / 2);
  frontGlass.name = 'Front_Tempered_Glass';
  chassis.add(frontGlass);

  const leftGlass = new THREE.Mesh(
    new THREE.BoxGeometry(panelT, glassH, D - panelT),
    [glassMat, glassMat, glassEdgeMat, glassEdgeMat, glassEdgeMat, glassEdgeMat]
  );
  leftGlass.position.set(W / 2 - panelT / 2, glassCenterY, -panelT / 2);
  leftGlass.name = 'Left_Tempered_Glass';
  chassis.add(leftGlass);

  // 8. Component Snap-Point Anchors (Compatible with all build scripts)
  const anchors = new THREE.Group();
  anchors.name = 'Component_Anchors';
  chassis.add(anchors);

  const addAnchor = (name, x, y, z) => {
    const pt = new THREE.Object3D();
    pt.name = name;
    pt.position.set(x, y, z);
    anchors.add(pt);
  };

  addAnchor('Anchor_Motherboard', chamberSplitX + 0.008, bodyH * 0.56, -0.055);
  addAnchor('Anchor_GPU', chamberSplitX + 0.075, bodyH * 0.40, -0.020);
  addAnchor('Anchor_Top_Radiator', 0.035, bodyH - 0.035, 0.000);
  addAnchor('Anchor_Top_Radiator_360', 0.035, bodyH - 0.035, 0.000);
  addAnchor('Anchor_Side_Fans', chamberSplitX + 0.015, bodyH * 0.50, 0.145);
  addAnchor('Anchor_Side_Fans_360', chamberSplitX + 0.015, bodyH * 0.50, 0.145);
  addAnchor('Anchor_Bottom_Fans', bayCenterX, skirtH + 0.010, 0.010);
  addAnchor('Anchor_Bottom_Fans_360', bayCenterX, skirtH + 0.010, 0.010);
  addAnchor('Anchor_Rear_Fan', 0.055, bodyH * 0.72, -D / 2 + 0.018);
  addAnchor('Anchor_Rear_Fan_120', 0.055, bodyH * 0.72, -D / 2 + 0.018);
  addAnchor('Anchor_PSU', -W / 2 + 0.062, 0.145, -D / 2 + 0.095);

  // 9. Part-Owned Case Interior RGB Lighting + setRGB() Controller
  const caseStripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  const caseTopStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.005, 0.41),
    caseStripMat
  );
  caseTopStrip.position.set(W / 2 - 0.028, bodyH - topPerimeterHeight - 0.004, 0.0);
  chassis.add(caseTopStrip);

  const caseChamberLight = new THREE.PointLight(0x38bdf8, 1.15, 0.75);
  caseChamberLight.position.set(0.05, bodyH * 0.65, 0.02);
  chassis.add(caseChamberLight);

  caseGroup.setRGB = function (colorInput, mode = 'solid') {
    if (mode === 'off') {
      caseStripMat.emissiveIntensity = 0;
      caseChamberLight.intensity = 0;
    } else {
      const c = colorInput instanceof THREE.Color ? colorInput : new THREE.Color(colorInput);
      caseStripMat.emissive.copy(c);
      caseStripMat.emissiveIntensity = 1.55;
      caseChamberLight.color.copy(c);
      caseChamberLight.intensity = 1.15;
    }
  };

  return caseGroup;
};