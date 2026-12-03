// PCPARTS/gaming-desk.js — Ergonomic Standing Gaming Desk Module (Three.js r147)

window.createGamingDesk = function (options = {}) {
  const isWhite = options.color === 'white';
  const deskHeight = options.height || 0.74;
  const topThickness = 0.028;

  const deskGroup = new THREE.Group();
  deskGroup.name = 'Ergonomic_Standing_Desk';
  deskGroup.userData.surfaceY = deskHeight;

  // Materials
  const topSurfaceMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf1f5f9 : 0x1a1d22,
    roughness: isWhite ? 0.42 : 0.52,
    metalness: 0.08,
  });

  const edgeTrimMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xcbd5e1 : 0x111317,
    roughness: 0.48,
    metalness: 0.25,
  });

  const frameSteelMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xd8dee9 : 0x14171c,
    roughness: 0.38,
    metalness: 0.72,
  });

  const darkAccentMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d10,
    roughness: 0.6,
    metalness: 0.2,
  });

  // 1. Ergonomic Curved-Front Tabletop (1.60m W x 0.76m D)
  // Shape defined in X-Z plane, then rotated to lie horizontal
  const W = 1.60;
  const D = 0.76;
  const hw = W / 2;
  const hd = D / 2;

  const topShape = new THREE.Shape();
  // Back edge (straight along z = -hd)
  topShape.moveTo(-hw + 0.02, -hd);
  topShape.lineTo(hw - 0.02, -hd);
  topShape.quadraticCurveTo(hw, -hd, hw, -hd + 0.02);

  // Right side edge
  topShape.lineTo(hw, hd - 0.05);
  // Front-right chamfer
  topShape.lineTo(hw - 0.06, hd);
  // Straight right wing before ergonomic curve
  topShape.lineTo(0.36, hd);
  // Smooth inward ergonomic belly curve along front edge
  topShape.bezierCurveTo(0.22, hd, 0.18, hd - 0.055, 0.0, hd - 0.055);
  topShape.bezierCurveTo(-0.18, hd - 0.055, -0.22, hd, -0.36, hd);
  // Straight left wing & front-left chamfer
  topShape.lineTo(-hw + 0.06, hd);
  topShape.lineTo(-hw, hd - 0.05);

  // Left side edge back to start
  topShape.lineTo(-hw, -hd + 0.02);
  topShape.quadraticCurveTo(-hw, -hd, -hw + 0.02, -hd);

  const extrudeSettings = {
    depth: topThickness - 0.004,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.002,
    bevelThickness: 0.002,
  };

  const topGeo = new THREE.ExtrudeGeometry(topShape, extrudeSettings);
  topGeo.rotateX(Math.PI / 2);

  const tableTop = new THREE.Mesh(topGeo, [topSurfaceMat, edgeTrimMat]);
  tableTop.position.set(0, deskHeight - 0.002, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  tableTop.name = 'Desk_Tabletop';
  deskGroup.add(tableTop);

  // 2. Under-Desk Steel Frame & Crossbar Support
  const underTopY = deskHeight - topThickness;
  const crossBeam = new THREE.Mesh(
    new THREE.BoxGeometry(1.26, 0.036, 0.048),
    frameSteelMat
  );
  crossBeam.position.set(0, underTopY - 0.018, -0.02);
  crossBeam.castShadow = true;
  deskGroup.add(crossBeam);

  // 3. Dual-Stage Motorized Standing Desk T-Legs
  const legPositionsX = [-0.63, 0.63];
  const legZ = -0.02;

  legPositionsX.forEach((lx, idx) => {
    const legAssembly = new THREE.Group();
    legAssembly.name = idx === 0 ? 'Desk_Leg_Left' : 'Desk_Leg_Right';

    // Top wing mounting bracket under tabletop
    const topWing = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.012, 0.54),
      frameSteelMat
    );
    topWing.position.set(lx, underTopY - 0.006, legZ);
    topWing.castShadow = true;
    legAssembly.add(topWing);

    // Gusset collar under bracket
    const collar = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.042, 0.115),
      frameSteelMat
    );
    collar.position.set(lx, underTopY - 0.028, legZ);
    collar.castShadow = true;
    legAssembly.add(collar);

    const footHeight = 0.024;
    const glideHeight = 0.008;
    const baseFootTopY = footHeight + glideHeight;
    const columnSpan = underTopY - 0.045 - baseFootTopY;

    // Upper telescoping rectangular steel tube (wider)
    const upperColH = columnSpan * 0.56;
    const upperCol = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, upperColH, 0.098),
      frameSteelMat
    );
    upperCol.position.set(lx, underTopY - 0.045 - upperColH / 2, legZ);
    upperCol.castShadow = true;
    upperCol.receiveShadow = true;
    legAssembly.add(upperCol);

    // Friction sleeve trim ring between upper & lower stages
    const sleeve = new THREE.Mesh(
      new THREE.BoxGeometry(0.078, 0.012, 0.102),
      darkAccentMat
    );
    sleeve.position.set(lx, underTopY - 0.045 - upperColH, legZ);
    legAssembly.add(sleeve);

    // Lower inner telescoping steel tube
    const lowerColH = columnSpan * 0.48;
    const lowerCol = new THREE.Mesh(
      new THREE.BoxGeometry(0.064, lowerColH, 0.086),
      frameSteelMat
    );
    lowerCol.position.set(lx, baseFootTopY + lowerColH / 2, legZ);
    lowerCol.castShadow = true;
    lowerCol.receiveShadow = true;
    legAssembly.add(lowerCol);

    // Floor Foot Beam with Tapered Front/Rear Ends (matching photo)
    const footLen = 0.64;
    const footW = 0.076;
    const footShape = new THREE.Shape();
    footShape.moveTo(-footLen / 2 + 0.025, 0);
    footShape.lineTo(footLen / 2 - 0.025, 0);
    footShape.lineTo(footLen / 2, footHeight * 0.45);
    footShape.lineTo(footLen / 2 - 0.018, footHeight);
    footShape.lineTo(-footLen / 2 + 0.018, footHeight);
    footShape.lineTo(-footLen / 2, footHeight * 0.45);
    footShape.closePath();

    const footGeo = new THREE.ExtrudeGeometry(footShape, {
      depth: footW,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002,
    });
    // Rotate so length runs along Z and width centers on X
    footGeo.rotateY(Math.PI / 2);
    footGeo.translate(-footW / 2, 0, 0);

    const footMesh = new THREE.Mesh(footGeo, frameSteelMat);
    footMesh.position.set(lx, glideHeight, legZ);
    footMesh.castShadow = true;
    footMesh.receiveShadow = true;
    legAssembly.add(footMesh);

    // Front & Rear Leveling Glides
    [-0.27, 0.27].forEach((gz) => {
      const glide = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.020, glideHeight, 16),
        darkAccentMat
      );
      glide.position.set(lx, glideHeight / 2, legZ + gz);
      legAssembly.add(glide);
    });

    deskGroup.add(legAssembly);
  });

  // 4. Digital Standing Desk Height Controller Pad (Front-Right Edge)
  const ctrlGroup = new THREE.Group();
  ctrlGroup.name = 'Desk_Height_Controller';
  ctrlGroup.position.set(0.56, underTopY - 0.014, hd - 0.018);

  const ctrlBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.115, 0.026, 0.044),
    darkAccentMat
  );
  ctrlBox.castShadow = true;
  ctrlGroup.add(ctrlBox);

  // Canvas texture for glowing digital height readout ("74.0") + touch buttons
  const ctrlCanvas = document.createElement('canvas');
  ctrlCanvas.width = 256;
  ctrlCanvas.height = 64;
  const ctx = ctrlCanvas.getContext('2d');
  ctx.fillStyle = '#090b0e';
  ctx.fillRect(0, 0, 256, 64);

  // Digital height display
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 28px monospace';
  ctx.fillText((deskHeight * 100).toFixed(1), 16, 42);

  // Up / Down / Memory preset icons
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('▲  ▼   1  2  3  M', 102, 39);

  const ctrlTex = new THREE.CanvasTexture(ctrlCanvas);
  const ctrlFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.106, 0.020),
    new THREE.MeshBasicMaterial({ map: ctrlTex })
  );
  ctrlFace.position.set(0, 0, 0.0225);
  ctrlGroup.add(ctrlFace);

  deskGroup.add(ctrlGroup);

  // 5. Component Snap Anchors on Tabletop Surface (y = deskHeight)
  const anchors = new THREE.Group();
  anchors.name = 'Desk_Anchors';

  const makeAnchor = (name, x, z) => {
    const a = new THREE.Object3D();
    a.name = name;
    a.position.set(x, deskHeight, z);
    anchors.add(a);
    return a;
  };

  makeAnchor('Anchor_PC_Tower', 0.44, -0.02);
  makeAnchor('Anchor_Monitor', -0.14, -0.26);
  makeAnchor('Anchor_Keyboard', -0.14, 0.06);
  makeAnchor('Anchor_Mouse', 0.16, 0.07);
  makeAnchor('Anchor_Headphones', -0.54, 0.04);

  deskGroup.add(anchors);

  return deskGroup;
};