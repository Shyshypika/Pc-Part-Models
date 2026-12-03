/**
 * Thermaltake Smart 500W (80 PLUS Non-Modular ATX Power Supply)
 * Path: PCPARTS/powersupply/thermaltake-smart-500w.js
 * Exposes: window.createThermaltakeSmart500W(options)
 */
(function (global) {
  function createThermaltakeSmart500W(options = {}) {
    const isWhite = options.color === 'white';
    const root = new THREE.Group();
    root.name = 'Thermaltake_Smart_500W';

    // Standard ATX PSU dimensions (150mm W x 86mm H x 140mm D)
    const width = 0.086;  // Oriented sideways in dual-chamber / vertical mount to match Anchor_PSU
    const height = 0.150;
    const depth = 0.140;

    const bodyColor = isWhite ? 0xf1f5f9 : 0x15181d;
    const trimColor = isWhite ? 0xcbd5e1 : 0x0d0f12;

    const chassisMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.55,
      metalness: 0.45,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: trimColor,
      roughness: 0.45,
      metalness: 0.65,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.25,
      metalness: 0.85,
    });
    const copperCoilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.35,
      metalness: 0.8,
    });
    const pcbInnerMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.7,
      metalness: 0.2,
    });

    // Main PSU Steel Enclosure
    const shell = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), chassisMat);
    shell.castShadow = true;
    shell.receiveShadow = true;
    root.add(shell);

    // Internal visible transformer / choke coils behind honeycomb exhaust
    const innerCore = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.78, height * 0.78, depth * 0.78),
      pcbInnerMat
    );
    root.add(innerCore);

    const chokeCoil = new THREE.Mesh(
      new THREE.TorusGeometry(0.014, 0.0045, 10, 20),
      copperCoilMat
    );
    chokeCoil.position.set(0.012, -0.022, -depth * 0.43);
    root.add(chokeCoil);

    // Rear Exhaust Honeycomb Texture & IEC Power Inlet (-Z face)
    const rearCanvas = document.createElement('canvas');
    rearCanvas.width = 256;
    rearCanvas.height = 512;
    const rCtx = rearCanvas.getContext('2d');
    rCtx.fillStyle = isWhite ? '#e2e8f0' : '#12151a';
    rCtx.fillRect(0, 0, 256, 512);

    // Honeycomb vents
    rCtx.fillStyle = '#050608';
    const hexR = 6;
    for (let y = 18; y < 494; y += 14) {
      const rowOffset = (Math.floor(y / 14) % 2) * 8;
      for (let x = 18 + rowOffset; x < 238; x += 16) {
        rCtx.beginPath();
        rCtx.arc(x, y, hexR, 0, Math.PI * 2);
        rCtx.fill();
      }
    }

    const rearTex = new THREE.CanvasTexture(rearCanvas);
    const rearPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 0.006, height - 0.006),
      new THREE.MeshStandardMaterial({ map: rearTex, roughness: 0.5, metalness: 0.5 })
    );
    rearPlate.rotation.y = Math.PI;
    rearPlate.position.z = -depth / 2 - 0.0005;
    root.add(rearPlate);

    // IEC C14 AC Power Socket + I/O Rocker Switch
    const iecBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.030, 0.050, 0.006),
      darkMetalMat
    );
    iecBezel.position.set(-0.014, 0.028, -depth / 2 - 0.002);
    root.add(iecBezel);

    const iecRecess = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.040, 0.004),
      new THREE.MeshBasicMaterial({ color: 0x050608 })
    );
    iecRecess.position.set(-0.014, 0.028, -depth / 2 - 0.0035);
    root.add(iecRecess);

    // 3 Prongs inside IEC inlet
    [
      [-0.014, 0.040],
      [-0.019, 0.018],
      [-0.009, 0.018],
    ].forEach(([px, py]) => {
      const prong = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.006, 0.005), chromeMat);
      prong.position.set(px, py, -depth / 2 - 0.003);
      root.add(prong);
    });

    // Power Rocker Switch
    const switchHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.026, 0.006),
      darkMetalMat
    );
    switchHousing.position.set(-0.014, -0.020, -depth / 2 - 0.002);
    root.add(switchHousing);

    const rocker = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.018, 0.005),
      new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.4 })
    );
    rocker.rotation.x = 0.25;
    rocker.position.set(-0.014, -0.020, -depth / 2 - 0.004);
    root.add(rocker);

    // Side Label Decal: "Thermaltake | SMART SERIES | 80 PLUS | SMART 500W"
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 512;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#f8fafc' : '#14171c';
    ctx.fillRect(0, 0, 512, 512);

    // Top white Thermaltake banner
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 32, 512, 132);

    // Thermaltake "Tt" circular badge
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 98, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('Tt', 50, 108);

    // Brand Name
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('Thermaltake', 106, 98);
    ctx.fillStyle = '#4b5563';
    ctx.font = '600 13px Arial, sans-serif';
    ctx.fillText('COOLall YOUR LIFE', 108, 120);

    // SMART SERIES tag on right of white banner
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('SMART SERIES', 355, 76);
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Arial, sans-serif';
    ctx.fillText('POWER SUPPLY', 355, 96);

    // 80 PLUS White Badge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 235, 74, 118);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('80', 52, 282);
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('PLUS', 50, 308);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(40, 322, 66, 26);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('STANDARD', 42, 339);

    // Big "SMART 500W" Typography
    ctx.fillStyle = isWhite ? '#0f172a' : '#f8fafc';
    ctx.font = 'bold 66px Arial, sans-serif';
    ctx.fillText('SMART', 128, 302);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('500W', 128, 366);

    const sideTex = new THREE.CanvasTexture(labelCanvas);
    const sideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.42,
      metalness: 0.15,
    });

    const leftLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(depth - 0.008, height - 0.008),
      sideMat
    );
    leftLabel.rotation.y = -Math.PI / 2;
    leftLabel.position.x = -width / 2 - 0.0005;
    root.add(leftLabel);

    const rightLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(depth - 0.008, height - 0.008),
      sideMat
    );
    rightLabel.rotation.y = Math.PI / 2;
    rightLabel.position.x = width / 2 + 0.0005;
    root.add(rightLabel);

    // 120mm Cooling Fan & Concentric Wire Grille (+X Intake Face)
    const fanGroup = new THREE.Group();
    fanGroup.position.set(width / 2 + 0.0008, 0, 0);
    fanGroup.rotation.y = Math.PI / 2;
    root.add(fanGroup);

    const fanCutout = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 32),
      new THREE.MeshBasicMaterial({ color: 0x07080a })
    );
    fanGroup.add(fanCutout);

    const rotor = new THREE.Group();
    rotor.name = 'PSU_Fan_Rotor';
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.006, 20),
      darkMetalMat
    );
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x1b1f26,
      roughness: 0.4,
      metalness: 0.2,
    });
    for (let i = 0; i < 9; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.036, 0.0018), bladeMat);
      const angle = (i / 9) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 0.033, Math.sin(angle) * 0.033, 0);
      blade.rotation.z = angle + Math.PI / 2;
      blade.rotation.y = 0.48;
      rotor.add(blade);
    }
    fanGroup.add(rotor);

    // Wire Fan Grille Rings + Crossbars
    [0.018, 0.028, 0.038, 0.048, 0.056].forEach((r) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.0011, 8, 36),
        darkMetalMat
      );
      ring.position.z = 0.003;
      fanGroup.add(ring);
    });

    [0, Math.PI / 2].forEach((rot) => {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0012, 0.0012, 0.116, 8),
        darkMetalMat
      );
      bar.rotation.z = rot;
      bar.position.z = 0.0035;
      fanGroup.add(bar);
    });

    // Non-modular fixed cable grommet exit on +Z face
    const grommet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.016, 0.008, 16),
      darkMetalMat
    );
    grommet.rotation.x = Math.PI / 2;
    grommet.position.set(0.010, -0.042, depth / 2 + 0.002);
    root.add(grommet);

    root.update = function (dt) {
      rotor.rotation.z -= dt * 14.0;
    };

    return root;
  }

  global.createThermaltakeSmart500W = createThermaltakeSmart500W;
})(window);