/**
 * PCPARTS/case/fractal-north.js
 * Procedural Fractal Design North Mid-Tower PC Case (Three.js r147)
 * Tuned internal geometry & anchors so GPU, PSU, fans & cables fit cleanly inside
 */
(function (global) {
  'use strict';

  function createWalnutWoodTexture(isWhite) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#c9a679' : '#6b4226';
    ctx.fillRect(0, 0, 256, 512);

    for (let i = 0; i < 180; i++) {
      const x = (i * 19) % 256;
      const w = 1 + (i % 3);
      ctx.fillStyle = isWhite
        ? `rgba(139, 98, 56, ${0.06 + (i % 5) * 0.025})`
        : `rgba(38, 20, 9, ${0.10 + (i % 6) * 0.035})`;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + Math.sin(i) * 6,
        170,
        x - Math.cos(i) * 6,
        340,
        x + Math.sin(i * 0.7) * 4,
        512
      );
      ctx.lineTo(x + w, 512);
      ctx.lineTo(x + w, 0);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createPerforatedVentTexture(isWhite) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#e2e8f0' : '#14161a';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#07080a';
    const cols = 14;
    const rows = 20;
    const padX = 28;
    const padY = 22;
    const stepX = (512 - padX * 2) / cols;
    const stepY = (512 - padY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * stepX + 4;
        const y = padY + r * stepY + 3;
        const w = stepX * 0.48;
        const h = stepY * 0.68;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, w / 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createFractalNorth(options = {}) {
    const isWhite = options.color === 'white';
    const pcCase = new THREE.Group();
    pcCase.name = 'Fractal_Design_North_Case';
    pcCase.userData.caseStyle = 'single-chamber';

    // Realistic mid-tower dimensions with ample GPU + cable chamber clearance:
    // Width (X): 0.236m, Height (Y): 0.468m, Depth (Z): 0.485m
    const W = 0.236;
    const H = 0.450;
    const D = 0.485;
    const footH = 0.018;
    const bodyBaseY = footH;

    const chassisMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xf1f5f9 : 0x15171b,
      roughness: 0.48,
      metalness: 0.35,
    });

    const darkInteriorMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe2e8f0 : 0x101215,
      roughness: 0.58,
      metalness: 0.25,
    });

    const brassGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.26,
      metalness: 0.88,
    });

    const woodSlatMat = new THREE.MeshStandardMaterial({
      map: createWalnutWoodTexture(isWhite),
      roughness: 0.62,
      metalness: 0.04,
    });

    const ventMeshMat = new THREE.MeshStandardMaterial({
      map: createPerforatedVentTexture(isWhite),
      roughness: 0.50,
      metalness: 0.40,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: isWhite ? 0xffffff : 0x94a3b8,
      transparent: true,
      opacity: isWhite ? 0.22 : 0.28,
      roughness: 0.06,
      metalness: 0.05,
      ior: 1.5,
      depthWrite: false,
    });

    // 1. 4x Cylindrical Feet with Brass/Gold Trim Rings
    const footPositions = [
      [-W / 2 + 0.028, -D / 2 + 0.038],
      [W / 2 - 0.028, -D / 2 + 0.038],
      [-W / 2 + 0.028, D / 2 - 0.038],
      [W / 2 - 0.028, D / 2 - 0.038],
    ];
    footPositions.forEach(([fx, fz]) => {
      const foot = new THREE.Group();
      foot.position.set(fx, footH / 2, fz);

      const rubberBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.014, footH * 0.65, 20),
        chassisMat
      );
      rubberBase.position.y = -footH * 0.15;
      foot.add(rubberBase);

      const brassRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0154, 0.0154, footH * 0.32, 20),
        brassGoldMat
      );
      brassRing.position.y = footH * 0.32;
      foot.add(brassRing);

      pcCase.add(foot);
    });

    // 2. Main Steel Chassis Shell
    const bottomPanel = new THREE.Mesh(new THREE.BoxGeometry(W, 0.012, D), chassisMat);
    bottomPanel.position.set(0, bodyBaseY + 0.006, 0);
    bottomPanel.castShadow = true;
    bottomPanel.receiveShadow = true;
    pcCase.add(bottomPanel);

    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.014, D), chassisMat);
    topFrame.position.set(0, bodyBaseY + H - 0.007, 0);
    topFrame.castShadow = true;
    pcCase.add(topFrame);

    const topMeshInsert = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.036, 0.015, D - 0.065),
      ventMeshMat
    );
    topMeshInsert.position.set(0, bodyBaseY + H - 0.006, -0.012);
    pcCase.add(topMeshInsert);

    // Brass-accented top front I/O buttons & ports
    const powerBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.002, 20),
      brassGoldMat
    );
    powerBtn.position.set(0.035, bodyBaseY + H + 0.0008, D / 2 - 0.022);
    pcCase.add(powerBtn);

    [-0.015, 0.0, 0.015].forEach((ix) => {
      const audioOrUsb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0022, 0.0022, 0.002, 12),
        brassGoldMat
      );
      audioOrUsb.position.set(ix, bodyBaseY + H + 0.0008, D / 2 - 0.022);
      pcCase.add(audioOrUsb);
    });

    // Right solid steel panel (-X side, encloses rear cable routing chamber)
    const rightSidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.004, H - 0.012, D), chassisMat);
    rightSidePanel.position.set(-W / 2 + 0.002, bodyBaseY + H / 2, 0);
    rightSidePanel.castShadow = true;
    rightSidePanel.receiveShadow = true;
    pcCase.add(rightSidePanel);

    // Rear wall (-Z)
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.004), ventMeshMat);
    rearWall.position.set(0, bodyBaseY + H / 2, -D / 2 + 0.002);
    pcCase.add(rearWall);

    // 3. Signature Fractal North Wooden Slat Front Bezel (+Z)
    const frontFrame = new THREE.Group();
    frontFrame.position.set(0, bodyBaseY + H / 2, D / 2 - 0.014);

    const frontBacking = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.018, H - 0.018, 0.006),
      darkInteriorMat
    );
    frontBacking.position.z = -0.004;
    frontFrame.add(frontBacking);

    const bezelTop = new THREE.Mesh(new THREE.BoxGeometry(W, 0.014, 0.026), chassisMat);
    bezelTop.position.set(0, H / 2 - 0.007, 0.003);
    const bezelBot = new THREE.Mesh(new THREE.BoxGeometry(W, 0.014, 0.026), chassisMat);
    bezelBot.position.set(0, -H / 2 + 0.007, 0.003);
    const bezelLeft = new THREE.Mesh(new THREE.BoxGeometry(0.012, H, 0.026), chassisMat);
    bezelLeft.position.set(W / 2 - 0.006, 0, 0.003);
    const bezelRight = new THREE.Mesh(new THREE.BoxGeometry(0.012, H, 0.026), chassisMat);
    bezelRight.position.set(-W / 2 + 0.006, 0, 0.003);
    frontFrame.add(bezelTop, bezelBot, bezelLeft, bezelRight);

    const slatCount = 10;
    const innerSpanW = W - 0.032;
    const slatPitch = innerSpanW / slatCount;
    const slatW = slatPitch * 0.56;
    const slatH = H - 0.028;
    const slatD = 0.015;

    for (let i = 0; i < slatCount; i++) {
      const sx = -innerSpanW / 2 + slatPitch * (i + 0.5);
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(slatW, slatH, slatD),
        woodSlatMat
      );
      slat.position.set(sx, 0, 0.007);
      slat.castShadow = true;
      slat.receiveShadow = true;
      frontFrame.add(slat);
    }

    pcCase.add(frontFrame);

    // 4. Interior Motherboard Tray & Bottom PSU Shroud Basement
    // Positioned at X = -0.068 so there is 0.048m cable room behind (-X)
    // and 0.184m GPU clearance in front (+X) before the glass panel at X = +0.116!
    const moboTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, H - 0.115, D - 0.075),
      darkInteriorMat
    );
    moboTray.position.set(-0.068, bodyBaseY + H / 2 + 0.042, -0.015);
    pcCase.add(moboTray);

    // Bottom PSU shroud tunnel (y = 0.018 to 0.122)
    const psuShroudTop = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.014, 0.004, D - 0.068),
      ventMeshMat
    );
    psuShroudTop.position.set(0, bodyBaseY + 0.104, -0.024);
    psuShroudTop.receiveShadow = true;
    pcCase.add(psuShroudTop);

    const psuShroudSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.104, D - 0.068),
      chassisMat
    );
    psuShroudSide.position.set(W / 2 - 0.010, bodyBaseY + 0.052, -0.024);
    pcCase.add(psuShroudSide);

    // 5. Left Tempered Glass Side Panel (+X side at X = +0.116)
    const leftGlassGroup = new THREE.Group();
    leftGlassGroup.name = 'Left_Tempered_Glass';

    const glassPane = new THREE.Mesh(
      new THREE.BoxGeometry(0.003, H - 0.024, D - 0.036),
      glassMat
    );
    glassPane.position.set(W / 2 - 0.002, bodyBaseY + H / 2, -0.008);
    leftGlassGroup.add(glassPane);

    const glassTopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.0036, 0.012, D - 0.036), chassisMat);
    glassTopTrim.position.set(W / 2 - 0.002, bodyBaseY + H - 0.018, -0.008);
    const glassBotTrim = new THREE.Mesh(new THREE.BoxGeometry(0.0036, 0.012, D - 0.036), chassisMat);
    glassBotTrim.position.set(W / 2 - 0.002, bodyBaseY + 0.018, -0.008);
    leftGlassGroup.add(glassTopTrim, glassBotTrim);

    pcCase.add(leftGlassGroup);

    // 6. Case-Specific Mount Anchors (Motherboard, PSU Basement, Rear I/O, Fans)
    const anchorsGroup = new THREE.Group();
    anchorsGroup.name = 'Component_Anchors';

    const addAnchor = (name, x, y, z) => {
      const a = new THREE.Object3D();
      a.name = name;
      a.position.set(x, y, z);
      anchorsGroup.add(a);
      return a;
    };

    // Motherboard recessed to X = -0.064 so RTX 5090 sits well inside glass (+0.116)
    addAnchor('Anchor_Motherboard', -0.064, 0.278, -0.055);

    // PSU sits horizontally inside the lower basement shroud (rotated flat)
    const psuAnchor = addAnchor('Anchor_PSU', -0.012, 0.068, -0.145);
    psuAnchor.rotation.set(0, 0, Math.PI / 2);

    // Rear I/O shield aligned with recessed motherboard backplate
    addAnchor('Anchor_Rear_IO', -0.052, 0.334, -0.240);

    // Properly aligned Fan Mounts:
    // - 1x 120mm Rear Exhaust fan centered on upper rear grille (aiming -Z out)
    // - 3x 120mm Front Intake fans stacked cleanly behind the walnut slats (aiming +Z/-Z straight into case)
    pcCase.userData.fanMounts = [
      { pos: [0.022, 0.342, -0.226], rot: [0, 0, 0] },           // Rear exhaust
      { pos: [0.016, 0.148, 0.206], rot: [0, Math.PI, 0] },      // Front intake bottom
      { pos: [0.016, 0.272, 0.206], rot: [0, Math.PI, 0] },      // Front intake middle
      { pos: [0.016, 0.396, 0.206], rot: [0, Math.PI, 0] },      // Front intake top
    ];

    pcCase.add(anchorsGroup);
    pcCase.setRGB = () => {};

    return pcCase;
  }

  global.createFractalNorth = createFractalNorth;
})(window);