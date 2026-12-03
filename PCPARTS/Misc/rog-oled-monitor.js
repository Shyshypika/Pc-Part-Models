// PCPARTS/rog-oled-monitor.js — ASUS ROG Swift OLED Gaming Monitor Module (Three.js r147)

window.createROGOledMonitor = function (options = {}) {
  const isWhite = options.color === 'white';
  const monitorGroup = new THREE.Group();
  monitorGroup.name = 'ASUS_ROG_OLED_Monitor';

  const rgbMaterials = [];

  // Materials
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d10,
    roughness: 0.35,
    metalness: 0.4,
  });

  const chassisMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe5e7eb : 0x16191f,
    roughness: 0.42,
    metalness: 0.68,
  });

  const standMetalMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xd1d5db : 0x1c2026,
    roughness: 0.34,
    metalness: 0.82,
  });

  const rogRedAccentMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xe11d48,
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });

  const rearRgbMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  rgbMaterials.push(rearRgbMat);

  // 1. Tripod V-Blade ROG Stand & Desk Projection Ring (base sits at y = 0)
  const standGroup = new THREE.Group();
  standGroup.name = 'ROG_Tripod_Stand';

  // Signature red ROG logo desk light projection between the front legs
  const projCanvas = document.createElement('canvas');
  projCanvas.width = 128;
  projCanvas.height = 128;
  const pCtx = projCanvas.getContext('2d');
  pCtx.clearRect(0, 0, 128, 128);
  pCtx.strokeStyle = '#ff1e42';
  pCtx.lineWidth = 6;
  pCtx.beginPath();
  pCtx.ellipse(64, 64, 48, 22, 0, 0, Math.PI * 2);
  pCtx.stroke();
  pCtx.fillStyle = 'rgba(255, 30, 66, 0.35)';
  pCtx.beginPath();
  pCtx.moveTo(32, 68);
  pCtx.lineTo(74, 48);
  pCtx.lineTo(96, 66);
  pCtx.lineTo(54, 78);
  pCtx.closePath();
  pCtx.fill();

  const projTex = new THREE.CanvasTexture(projCanvas);
  const deskProjection = new THREE.Mesh(
    new THREE.PlaneGeometry(0.068, 0.042),
    new THREE.MeshBasicMaterial({
      map: projTex,
      transparent: true,
      depthWrite: false,
    })
  );
  deskProjection.rotation.x = -Math.PI / 2;
  deskProjection.position.set(0, 0.0012, 0.055);
  standGroup.add(deskProjection);

  // Center cylindrical stand hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.032, 0.044, 24),
    standMetalMat
  );
  hub.position.set(0, 0.032, -0.025);
  hub.castShadow = true;
  standGroup.add(hub);

  // Glowing red ring collar at bottom of hub
  const hubRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.027, 0.0022, 10, 28),
    rogRedAccentMat
  );
  hubRing.rotation.x = Math.PI / 2;
  hubRing.position.set(0, 0.014, -0.025);
  standGroup.add(hubRing);

  // Two angled front V-blades + one rear stabilizer foot
  const makeBladeLeg = (angleY, length, width) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.010, length),
      standMetalMat
    );
    leg.position.set(
      Math.sin(angleY) * (length * 0.48),
      0.006,
      -0.025 + Math.cos(angleY) * (length * 0.48)
    );
    leg.rotation.y = angleY;
    leg.rotation.x = 0.035;
    leg.castShadow = true;
    leg.receiveShadow = true;
    return leg;
  };

  standGroup.add(makeBladeLeg(-1.05, 0.215, 0.020)); // Front-left blade
  standGroup.add(makeBladeLeg(1.05, 0.215, 0.020));  // Front-right blade
  standGroup.add(makeBladeLeg(Math.PI, 0.115, 0.024)); // Rear stabilizer leg

  // Vertical ergonomic column with cable pass-through slot
  const colH = 0.275;
  const colGroup = new THREE.Group();
  colGroup.position.set(0, 0.045 + colH / 2, -0.032);
  colGroup.rotation.x = -0.05;

  const leftPillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, colH, 0.038),
    standMetalMat
  );
  leftPillar.position.x = -0.015;
  leftPillar.castShadow = true;

  const rightPillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, colH, 0.038),
    standMetalMat
  );
  rightPillar.position.x = 0.015;
  rightPillar.castShadow = true;

  const topCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.052, 0.036, 0.044),
    chassisMat
  );
  topCap.position.y = colH / 2 - 0.018;

  const midBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.028, 0.040),
    chassisMat
  );
  midBridge.position.y = -colH / 2 + 0.032;

  const accentBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.008, 0.003),
    rogRedAccentMat
  );
  accentBadge.position.set(0, -colH / 2 + 0.032, 0.021);

  colGroup.add(leftPillar, rightPillar, topCap, midBridge, accentBadge);
  standGroup.add(colGroup);
  monitorGroup.add(standGroup);

  // 2. 27" Ultra-Thin OLED Display Head (61.2cm W x 35.4cm H)
  const screenW = 0.612;
  const screenH = 0.354;
  const screenCenterY = 0.295;

  const headGroup = new THREE.Group();
  headGroup.name = 'OLED_Display_Head';
  headGroup.position.set(0, screenCenterY, 0.008);
  headGroup.rotation.x = -0.035; // Slight ergonomic upward tilt

  // Ultra-thin dark metallic OLED perimeter frame (4.5mm edge)
  const outerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(screenW, screenH, 0.0065),
    bezelMat
  );
  outerFrame.castShadow = true;
  outerFrame.receiveShadow = true;
  headGroup.add(outerFrame);

  // Rear electronics housing backpack (centered, like real ROG OLED panels)
  const rearHousing = new THREE.Mesh(
    new THREE.BoxGeometry(screenW * 0.62, screenH * 0.58, 0.024),
    chassisMat
  );
  rearHousing.position.set(0, -0.012, -0.014);
  rearHousing.castShadow = true;
  headGroup.add(rearHousing);

  // Rear RGB ROG Aura Sync Light Bar & Eye Emblem
  const rearLightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(screenW * 0.44, 0.006, 0.003),
    rearRgbMat
  );
  rearLightStrip.position.set(0, screenH * 0.21, -0.0265);
  headGroup.add(rearLightStrip);

  const rearEyeEmblem = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.032, 0.003),
    rearRgbMat
  );
  rearEyeEmblem.position.set(0.11, 0.02, -0.0265);
  headGroup.add(rearEyeEmblem);

  // Bottom chin sensor pod with subtle red ROG indicator LED
  const chinPod = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.011, 0.012),
    bezelMat
  );
  chinPod.position.set(0, -screenH / 2 - 0.0045, 0.001);
  headGroup.add(chinPod);

  const chinLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.0025, 0.002),
    rogRedAccentMat
  );
  chinLed.position.set(0, -screenH / 2 - 0.005, 0.0072);
  headGroup.add(chinLed);

  // 3. Procedural High-Resolution ROG Nebula OLED Wallpaper + "ASUS OLED" Badge
  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 1024;
  oledCanvas.height = 592;
  const ctx = oledCanvas.getContext('2d');

  // Deep true-black OLED background
  ctx.fillStyle = '#030408';
  ctx.fillRect(0, 0, 1024, 592);

  // Vibrant cosmic nebula clouds (violet, magenta, electric cyan)
  const addNebulaGlow = (x, y, r, c1, c2) => {
    const grad = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.55, c2);
    grad.addColorStop(1, 'rgba(3,4,8,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  addNebulaGlow(640, 180, 260, 'rgba(236, 72, 153, 0.72)', 'rgba(139, 92, 246, 0.28)');
  addNebulaGlow(310, 310, 280, 'rgba(59, 130, 246, 0.65)', 'rgba(99, 102, 241, 0.24)');
  addNebulaGlow(520, 350, 250, 'rgba(168, 85, 247, 0.70)', 'rgba(30, 27, 75, 0.22)');
  addNebulaGlow(730, 410, 210, 'rgba(56, 189, 248, 0.55)', 'rgba(15, 23, 42, 0.15)');

  // Fine stardust & cosmic particles
  for (let i = 0; i < 420; i++) {
    const sx = (Math.sin(i * 78.233) * 0.5 + 0.5) * 1024;
    const sy = (Math.cos(i * 45.164) * 0.5 + 0.5) * 592;
    const sr = (i % 3 === 0) ? 1.8 : 0.9;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(244, 114, 182, 0.85)' : 'rgba(224, 242, 254, 0.75)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy metallic ASUS ROG Eye Crest in center
  ctx.save();
  ctx.translate(512, 292);
  ctx.shadowColor = 'rgba(192, 132, 252, 0.9)';
  ctx.shadowBlur = 24;

  const bladeGrad = ctx.createLinearGradient(-150, -90, 160, 90);
  bladeGrad.addColorStop(0, '#f8fafc');
  bladeGrad.addColorStop(0.45, '#c084fc');
  bladeGrad.addColorStop(0.75, '#38bdf8');
  bladeGrad.addColorStop(1, '#f472b6');

  ctx.strokeStyle = bladeGrad;
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';

  // Upper sweeping ROG wing
  ctx.beginPath();
  ctx.moveTo(-145, 24);
  ctx.quadraticCurveTo(-20, -82, 155, -86);
  ctx.quadraticCurveTo(35, -24, -48, 12);
  ctx.closePath();
  ctx.stroke();

  // Lower inner ROG eye blade
  ctx.beginPath();
  ctx.moveTo(-55, 36);
  ctx.lineTo(68, -22);
  ctx.lineTo(148, 34);
  ctx.lineTo(18, 76);
  ctx.lineTo(-22, 46);
  ctx.lineTo(54, 18);
  ctx.lineTo(24, 2);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Bottom-Right Rainbow Ring "ASUS OLED" Sticker Badge (matching reference image)
  const bx = 918;
  const by = 492;
  const br = 48;
  const ringGrad = ctx.createLinearGradient(bx - br, by - br, bx + br, by + br);
  ringGrad.addColorStop(0, '#38bdf8');
  ringGrad.addColorStop(0.35, '#a855f7');
  ringGrad.addColorStop(0.7, '#f43f5e');
  ringGrad.addColorStop(1, '#facc15');

  ctx.fillStyle = '#07090d';
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(bx, by, br - 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ASUS', bx, by - 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('OLED', bx, by + 16);

  const screenTex = new THREE.CanvasTexture(oledCanvas);
  screenTex.anisotropy = 4;

  const oledPanelMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.14,
    metalness: 0.08,
  });

  const oledPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW - 0.010, screenH - 0.010),
    oledPanelMat
  );
  oledPanel.position.set(0, 0, 0.0036);
  oledPanel.name = 'OLED_Active_Screen';
  headGroup.add(oledPanel);

  monitorGroup.add(headGroup);

  // Sync Rear Aura RGB with System RGB
  monitorGroup.setRGB = (color, mode) => {
    rgbMaterials.forEach((mat) => {
      if (mode === 'off') {
        mat.emissiveIntensity = 0;
        mat.color.setHex(0x1f242d);
      } else {
        mat.color.copy(color);
        mat.emissive.copy(color);
        mat.emissiveIntensity = 1.5;
      }
    });
  };

  return monitorGroup;
};