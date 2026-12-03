/**
 * APC Back-UPS Pro BN1350M2 (1350VA / 810W) Uninterruptible Power Supply
 * Path: PCPARTS/Misc/apc-bn1350m2-ups.js
 * Exposes: window.createAPCBN1350M2UPS(options)
 * 1 unit = 1 meter. Grounded at y = 0, facing +Z.
 */
(function (global) {
  function createLCDDisplayTexture() {
    const w = 512;
    const h = 420;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Deep dark LCD glass background
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, w, h);

    // Subtle inner LCD bezel frame
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    const cyan = '#5ce1e6';
    const dimCyan = '#1d4d57';

    ctx.strokeStyle = cyan;
    ctx.fillStyle = cyan;
    ctx.lineWidth = 3;

    // 1. Top-Left Battery Icon + "ON BATT"
    ctx.strokeRect(42, 72, 68, 36);
    ctx.fillRect(110, 82, 7, 16);
    ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = dimCyan;
    ctx.fillText('ON BATT', 44, 126);

    // 2. Top-Right Load Wedge Indicator ("LOAD")
    ctx.strokeStyle = cyan;
    ctx.beginPath();
    ctx.moveTo(228, 52);
    ctx.lineTo(445, 36);
    ctx.lineTo(445, 58);
    ctx.lineTo(228, 58);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = cyan;
    ctx.fillRect(233, 50, 42, 6);
    ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = dimCyan;
    ctx.fillText('LOAD', 228, 74);

    // 3. 5-Segment Battery Charge Bar Graph
    ctx.strokeStyle = cyan;
    ctx.strokeRect(228, 82, 218, 36);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = cyan;
      ctx.fillRect(236 + i * 41, 88, 35, 24);
    }

    // 4. Muted Speaker Icon (Middle Right)
    ctx.save();
    ctx.translate(385, 168);
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.lineTo(-6, -8);
    ctx.lineTo(6, -18);
    ctx.lineTo(6, 18);
    ctx.lineTo(-6, 8);
    ctx.lineTo(-16, 8);
    ctx.closePath();
    ctx.stroke();

    // Sound waves + slash
    ctx.beginPath();
    ctx.arc(10, 0, 9, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, 0, 16, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, -22);
    ctx.lineTo(26, 22);
    ctx.stroke();
    ctx.restore();

    // 5. Bottom-Left Clock/Timer Icon
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(68, 286, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(68, 286);
    ctx.lineTo(68, 272);
    ctx.moveTo(68, 286);
    ctx.lineTo(79, 292);
    ctx.stroke();

    // 6. Large 7-Segment "125" Runtime Readout + "MINS"
    ctx.fillStyle = cyan;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 116px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('125', 135, 315);
    ctx.shadowBlur = 0;

    ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('MINS', 368, 315);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createFrontBrandingTexture(isWhite) {
    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#e2e8f0' : '#08090c';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = isWhite ? '#1e293b' : '#cbd5e1';
    ctx.textAlign = 'center';

    // "Back-UPS 1350"
    ctx.font = '600 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Back-UPS', 256, 175);
    ctx.fillText('1350', 256, 210);

    // Bold "APC" Logo + "by Schneider Electric"
    ctx.fillStyle = isWhite ? '#0f172a' : '#f1f5f9';
    ctx.font = '900 72px "Arial Black", Impact, sans-serif';
    ctx.fillText('APC', 256, 370);

    ctx.font = '600 20px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = isWhite ? '#475569' : '#94a3b8';
    ctx.fillText('by Schneider Electric', 256, 400);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createSideVentTexture(isWhite) {
    const w = 512;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#cbd5e1' : '#181b20';
    ctx.fillRect(0, 0, w, h);

    // Outer recessed border
    ctx.strokeStyle = isWhite ? '#94a3b8' : '#0d0f12';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Diagonal louver vent slots
    ctx.fillStyle = '#07080a';
    const rows = 6;
    const cols = 18;
    const padX = 22;
    const padY = 22;
    const stepX = (w - padX * 2) / cols;
    const stepY = (h - padY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.save();
        ctx.translate(padX + c * stepX + stepX * 0.5, padY + r * stepY + stepY * 0.5);
        ctx.transform(1, 0, Math.tan(-0.28), 1, 0, 0);
        ctx.fillRect(-stepX * 0.34, -stepY * 0.24, stepX * 0.68, stepY * 0.48);
        ctx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createUsbModuleTexture(isWhite) {
    const w = 256;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#cbd5e1' : '#14171d';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = isWhite ? '#94a3b8' : '#262b35';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // "5V === 3.0A"
    ctx.fillStyle = isWhite ? '#334155' : '#cbd5e1';
    ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('5V ⎓ 3.0A', 128, 136);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createEnergyStarTexture() {
    const w = 128;
    const h = 128;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 22px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('energy', 64, 54);
    ctx.fillRect(10, 74, w - 20, 44);

    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 17px Arial, sans-serif';
    ctx.fillText('ENERGY STAR', 64, 102);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createAPCBN1350M2UPS(options = {}) {
    const isWhite = options.color === 'white';
    const upsGroup = new THREE.Group();
    upsGroup.name = 'APC_BackUPS_Pro_BN1350M2';

    // Physical dimensions (1 unit = 1 meter): ~9.8cm W x 25.8cm H x 36.8cm D
    const W = 0.098;
    const H = 0.258;
    const D = 0.368;

    // --- Materials ---
    const chassisMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe2e8f0 : 0x1b1e24,
      roughness: 0.56,
      metalness: 0.08,
    });

    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xcbd5e1 : 0x111318,
      roughness: 0.45,
      metalness: 0.14,
    });

    const glossFaceMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xf8fafc : 0x07080b,
      roughness: 0.10,
      metalness: 0.35,
    });

    const metalPortMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.85,
    });

    const lcdTex = createLCDDisplayTexture();
    const lcdMat = new THREE.MeshStandardMaterial({
      map: lcdTex,
      emissive: new THREE.Color(0x38bdf8),
      emissiveMap: lcdTex,
      emissiveIntensity: 1.15,
      roughness: 0.15,
    });

    // =========================================================================
    // 1. MAIN TOWER CHASSIS & CHAMFERED FRONT SHOULDERS
    // =========================================================================
    // Rubber feet
    [
      [-W * 0.36, -D * 0.38],
      [W * 0.36, -D * 0.38],
      [-W * 0.36, D * 0.36],
      [W * 0.36, D * 0.36],
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.009, 0.004, 16),
        darkTrimMat
      );
      foot.position.set(fx, 0.002, fz);
      upsGroup.add(foot);
    });

    const bodyY = 0.004 + H * 0.5;

    // Rear & Main Body Block
    const mainBody = new THREE.Mesh(
      new THREE.BoxGeometry(W, H, D - 0.022),
      chassisMat
    );
    mainBody.position.set(0, bodyY, -0.011);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    upsGroup.add(mainBody);

    // Tapered / Chamfered Front Nose Housing (+Z)
    const frontNose = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.84, H - 0.004, 0.026),
      chassisMat
    );
    frontNose.position.set(0, bodyY, D * 0.5 - 0.013);
    frontNose.castShadow = true;
    upsGroup.add(frontNose);

    // Angled left & right front vertical shoulders
    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, H - 0.004, 0.026),
        chassisMat
      );
      shoulder.position.set(side * (W * 0.435), bodyY, D * 0.5 - 0.015);
      shoulder.rotation.y = side * -0.36;
      upsGroup.add(shoulder);
    });

    // =========================================================================
    // 2. TOP & SIDE LOUVER VENTILATION GRILLES + SIDE BATTERY DOOR SEAM
    // =========================================================================
    const sideVentMat = new THREE.MeshStandardMaterial({
      map: createSideVentTexture(isWhite),
      roughness: 0.65,
      metalness: 0.08,
    });

    // Top ventilation grille (aligned front-to-back along Z)
    const topVent = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.72, D * 0.84),
      sideVentMat
    );
    topVent.rotation.x = -Math.PI / 2;
    topVent.position.set(0, 0.004 + H + 0.0005, -0.011);
    upsGroup.add(topVent);

    // Upper & Lower Side Ventilation Grilles + Horizontal Battery Door Seam
    [-1, 1].forEach((side) => {
      const xWall = side * (W * 0.5 + 0.0005);
      const rotY = side * (Math.PI / 2);

      // Upper vent strip
      const upperVent = new THREE.Mesh(new THREE.PlaneGeometry(D * 0.82, 0.036), sideVentMat);
      upperVent.position.set(xWall, bodyY + H * 0.34, -0.010);
      upperVent.rotation.y = rotY;
      upsGroup.add(upperVent);

      // Lower vent strip
      const lowerVent = new THREE.Mesh(new THREE.PlaneGeometry(D * 0.82, 0.036), sideVentMat);
      lowerVent.position.set(xWall, bodyY - H * 0.34, -0.010);
      lowerVent.rotation.y = rotY;
      upsGroup.add(lowerVent);

      // Horizontal battery access door groove line
      const seamLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.0012, 0.0022, D * 0.90),
        darkTrimMat
      );
      seamLine.position.set(side * (W * 0.5), bodyY, -0.010);
      upsGroup.add(seamLine);

      // Center embossed APC latch plate on side panel
      const sideBadge = new THREE.Mesh(
        new THREE.BoxGeometry(0.002, 0.034, 0.044),
        chassisMat
      );
      sideBadge.position.set(side * (W * 0.5 + 0.0006), bodyY, -0.010);
      upsGroup.add(sideBadge);
    });

    // Bottom-right ENERGY STAR badge on front shoulder
    const energyStarBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.012, 0.014),
      new THREE.MeshBasicMaterial({ map: createEnergyStarTexture() })
    );
    energyStarBadge.position.set(W * 0.37, 0.016, D * 0.5 - 0.002);
    energyStarBadge.rotation.y = 0.25;
    upsGroup.add(energyStarBadge);

    // =========================================================================
    // 3. GLOSSY BLACK FRONT BEZEL, LCD SCREEN, 3 BUTTONS & USB-A/C MODULE
    // =========================================================================
    const frontZ = D * 0.5 + 0.0005;

    // Full-height glossy black vertical center bezel
    const centerBezel = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.62, H - 0.012, 0.004),
      glossFaceMat
    );
    centerBezel.position.set(0, bodyY, frontZ - 0.001);
    upsGroup.add(centerBezel);

    // Backlit Cyan LCD Display Panel (upper half of bezel)
    const lcdScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.52, 0.068),
      lcdMat
    );
    lcdScreen.position.set(0, bodyY + 0.072, frontZ + 0.0014);
    upsGroup.add(lcdScreen);

    // 3 Circular Control Buttons beneath LCD: [Display/Menu]  [Power]  [Mute]
    const btnY = bodyY + 0.024;
    [
      { x: -0.018, r: 0.0042 }, // Display button
      { x: 0.000,  r: 0.0056 }, // Center Power button
      { x: 0.018,  r: 0.0042 }, // Mute button
    ].forEach((b) => {
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(b.r + 0.0012, b.r + 0.0012, 0.002, 24),
        darkTrimMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(b.x, btnY, frontZ + 0.0012);
      upsGroup.add(ring);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(b.r, b.r, 0.0025, 24),
        glossFaceMat
      );
      cap.rotation.x = Math.PI / 2;
      cap.position.set(b.x, btnY, frontZ + 0.0018);
      upsGroup.add(cap);
    });

    // Recessed USB-A + USB-C Charging Module ("5V === 3.0A")
    const usbBoxY = bodyY - 0.014;
    const usbModule = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.034, 0.0025),
      new THREE.MeshStandardMaterial({
        map: createUsbModuleTexture(isWhite),
        roughness: 0.45,
        metalness: 0.15,
      })
    );
    usbModule.position.set(0, usbBoxY, frontZ + 0.0014);
    upsGroup.add(usbModule);

    // USB Type-A Port
    const usbAFrame = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.0055, 0.002), metalPortMat);
    usbAFrame.position.set(0, usbBoxY + 0.0085, frontZ + 0.0024);
    const usbATongue = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.0016, 0.0022), darkTrimMat);
    usbATongue.position.set(0, usbBoxY + 0.0092, frontZ + 0.0026);
    upsGroup.add(usbAFrame, usbATongue);

    // USB Type-C Port
    const usbCFrame = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.0032, 0.002), metalPortMat);
    usbCFrame.position.set(0, usbBoxY - 0.0085, frontZ + 0.0024);
    upsGroup.add(usbCFrame);

    // Lower Front Branding Panel ("Back-UPS 1350" + "APC by Schneider Electric")
    const brandPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.56, 0.072),
      new THREE.MeshStandardMaterial({
        map: createFrontBrandingTexture(isWhite),
        roughness: 0.15,
        metalness: 0.25,
      })
    );
    brandPlate.position.set(0, bodyY - 0.075, frontZ + 0.0013);
    upsGroup.add(brandPlate);

    // =========================================================================
    // 4. REAR PANEL (-Z): 10 NEMA 5-15R OUTLETS, DATA PORTS & AC CORD
    // =========================================================================
    const rearZ = -D * 0.5 - 0.0005;

    // 2 columns x 5 rows of NEMA 5-15R 3-prong outlets
    [-0.022, 0.022].forEach((ox) => {
      for (let row = 0; row < 5; row++) {
        const oy = 0.044 + row * 0.033;
        const socketPlate = new THREE.Mesh(
          new THREE.BoxGeometry(0.028, 0.025, 0.002),
          darkTrimMat
        );
        socketPlate.position.set(ox, oy, rearZ);
        upsGroup.add(socketPlate);

        // Neutral, Hot, and Ground slots
        const slotL = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.007, 0.0025), glossFaceMat);
        slotL.position.set(ox - 0.006, oy + 0.003, rearZ - 0.0004);
        const slotR = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.006, 0.0025), glossFaceMat);
        slotR.position.set(ox + 0.006, oy + 0.003, rearZ - 0.0004);
        const groundHole = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.0025, 12), glossFaceMat);
        groundHole.rotation.x = Math.PI / 2;
        groundHole.position.set(ox, oy - 0.005, rearZ - 0.0004);
        upsGroup.add(slotL, slotR, groundHole);
      }
    });

    // Top-rear Coax & Ethernet Surge Protection Jacks + USB Data Port
    const dataBlock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.032, 0.003), darkTrimMat);
    dataBlock.position.set(0, bodyY + H * 0.37, rearZ);
    upsGroup.add(dataBlock);

    [-0.020, 0.020].forEach((cx) => {
      const coax = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.008, 16), metalPortMat);
      coax.rotation.x = Math.PI / 2;
      coax.position.set(cx, bodyY + H * 0.37, rearZ - 0.004);
      upsGroup.add(coax);
    });

    // Rear AC Power Cord Relief Boot
    const cordBoot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.009, 0.018, 16),
      darkTrimMat
    );
    cordBoot.rotation.x = Math.PI / 2;
    cordBoot.position.set(0, 0.018, rearZ - 0.008);
    upsGroup.add(cordBoot);

    // Anchor for power cable routing
    const upsOutAnchor = new THREE.Object3D();
    upsOutAnchor.name = 'Anchor_UPS_Outlet';
    upsOutAnchor.position.set(-0.022, 0.143, rearZ);
    upsGroup.add(upsOutAnchor);

    // Sync LCD backlight with studio RGB controller
    upsGroup.setRGB = function (color, mode) {
      if (mode === 'off') {
        lcdMat.emissiveIntensity = 0.08;
      } else if (mode === 'solid') {
        lcdMat.emissive.copy(color);
        lcdMat.emissiveIntensity = 1.25;
      } else {
        // Default signature APC ice-cyan LCD backlight in rainbow mode
        lcdMat.emissive.setHex(0x38bdf8);
        lcdMat.emissiveIntensity = 1.15;
      }
    };

    return upsGroup;
  }

  global.createAPCBN1350M2UPS = createAPCBN1350M2UPS;
})(typeof window !== 'undefined' ? window : this);