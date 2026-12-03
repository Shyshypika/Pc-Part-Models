// PCPARTS/am5-motherboard.js — ASRock B650M-HDV/M.2 (AM5 Micro-ATX, 244mm x 244mm, Works on file://)

function createASRockPCBTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep matte charcoal PCB base
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, size, size);

  // Subtle circuit trace grain
  ctx.strokeStyle = '#20232a';
  ctx.lineWidth = 2;
  for (let i = 0; i < size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  // Signature ASRock B650M-HDV/M.2 diagonal light-gray geometric stripes
  ctx.save();
  ctx.fillStyle = '#6f747e';
  const drawDiagStripe = (x1, y1, w, len, angleDeg) => {
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.fillRect(0, 0, w, len);
    ctx.restore();
  };

  // Stripes around CPU socket & middle board
  drawDiagStripe(410, 40, 12, 320, -38);
  drawDiagStripe(434, 40, 6, 320, -38);
  drawDiagStripe(635, 35, 18, 560, -38);
  drawDiagStripe(665, 35, 8, 560, -38);
  drawDiagStripe(230, 560, 16, 480, -38);
  drawDiagStripe(258, 560, 7, 480, -38);
  drawDiagStripe(460, 620, 22, 420, -38);
  drawDiagStripe(495, 620, 9, 420, -38);
  ctx.restore();

  // Silkscreen Model Branding ("ASRock B650M-HDV/M.2 DDR5") beside RAM slots
  ctx.save();
  ctx.translate(718, 535);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#b4bac4';
  ctx.font = 'italic 700 28px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('ASRock', 0, 0);
  ctx.fillStyle = '#8b929e';
  ctx.font = '700 26px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('B650M-HDV/M.2', 118, 0);
  ctx.fillStyle = '#aeb4be';
  ctx.font = '700 22px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('DDR5', 330, 0);
  ctx.restore();

  // M.2 & Regulatory Silkscreen labels
  ctx.fillStyle = '#9aa1ad';
  ctx.font = '700 16px monospace';
  ctx.fillText('BLAZING M.2', 395, 515);
  ctx.fillText('PCIe Gen5 x4', 395, 535);
  ctx.fillText('HYPER M.2', 645, 825);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createVRMStripedTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Anodized black aluminum base
  ctx.fillStyle = '#111215';
  ctx.fillRect(0, 0, size, size);

  // Fine vertical heatsink fins on top & right edge
  ctx.fillStyle = '#1d2026';
  for (let x = 280; x < size; x += 18) {
    ctx.fillRect(x, 0, 7, size);
  }

  // Signature white/silver diagonal geometric stripes on lower-left VRM block
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 140, 275, 372);
  ctx.clip();

  ctx.strokeStyle = '#e6eaf0';
  ctx.lineWidth = 14;
  for (let i = -220; i < 420; i += 28) {
    ctx.beginPath();
    ctx.moveTo(0, 150 + i);
    ctx.lineTo(270, 420 + i);
    ctx.stroke();
  }

  // Nested silver/white chevron accent corner
  ctx.strokeStyle = '#cfd5df';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 345, 165, 145);
  ctx.strokeRect(42, 363, 129, 109);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createLGA1718PinGridTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#8b8576';
  ctx.fillRect(0, 0, size, size);

  // Micro LGA gold/gray contact dot matrix
  ctx.fillStyle = '#c5b896';
  for (let y = 8; y < size - 8; y += 6) {
    for (let x = 8; x < size - 8; x += 6) {
      if (x > 106 && x < 150 && y > 106 && y < 150) continue; // Center capacitor island
      ctx.fillRect(x, y, 3, 3);
    }
  }

  // Center SMD array
  ctx.fillStyle = '#2d3139';
  ctx.fillRect(108, 108, 40, 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the ASRock B650M-HDV/M.2 AM5 Micro-ATX Motherboard (244mm H x 244mm D)
 * Local orientation:
 *   +X = Component side (faces left tempered glass)
 *   -X = Backplate side (mounts onto motherboard tray)
 *   +Y = Top edge
 *   -Y = Bottom edge
 *   -Z = Rear I/O edge
 *   +Z = Front 24-pin ATX edge
 */
window.createAM5Motherboard = function () {
  const mbH = 0.244; // 244 mm Micro-ATX height
  const mbD = 0.244; // 244 mm Micro-ATX depth
  const pcbT = 0.0018;

  const mbGroup = new THREE.Group();
  mbGroup.name = 'ASRock_B650M_HDV_M2';

  // --- Materials ---
  const pcbTex = createASRockPCBTexture();
  const pcbFrontMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.44,
    metalness: 0.16,
  });
  const pcbDarkMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.5,
    metalness: 0.2,
  });

  const blackHeatsinkMat = new THREE.MeshStandardMaterial({
    color: 0x111215,
    roughness: 0.32,
    metalness: 0.78,
  });

  const vrmTex = createVRMStripedTexture();
  const vrmHeatsinkMat = new THREE.MeshStandardMaterial({
    map: vrmTex,
    roughness: 0.30,
    metalness: 0.72,
  });

  const silverMetalMat = new THREE.MeshStandardMaterial({
    color: 0xd4dae3,
    roughness: 0.24,
    metalness: 0.88,
  });

  const plasticBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0d0e11,
    roughness: 0.52,
    metalness: 0.15,
  });

  const goldCapMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughness: 0.24,
    metalness: 0.90,
  });

  // --- 1. Main 244mm x 244mm PCB with Custom Silkscreen ---
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(pcbT, mbH, mbD),
    [
      pcbFrontMat, // +X front component face
      pcbDarkMat,  // -X back face
      pcbDarkMat,
      pcbDarkMat,
      pcbDarkMat,
      pcbDarkMat,
    ]
  );
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  mbGroup.add(pcb);

  const surfaceX = pcbT / 2;

  // --- 2. Pre-Installed Silver Rear I/O Shield & Port Stacks ---
  const ioShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.158, 0.0025),
    silverMetalMat
  );
  ioShield.position.set(surfaceX + 0.020, 0.038, -mbD / 2 - 0.004);
  ioShield.castShadow = true;
  mbGroup.add(ioShield);

  // Rear USB / HDMI / DP / Audio Port Towers behind the VRM heatsink
  [
    { y: 0.088, h: 0.018 },
    { y: 0.056, h: 0.022 },
    { y: 0.020, h: 0.028 },
    { y: -0.022, h: 0.032 },
  ].forEach((tower) => {
    const portBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, tower.h, 0.016),
      silverMetalMat
    );
    portBox.position.set(surfaceX + 0.008, tower.y, -mbD / 2 + 0.008);
    mbGroup.add(portBox);
  });

  // --- 3. Signature Striped Left VRM Heatsink & Top VRM Heatsink ---
  const leftVrm = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.122, 0.048),
    [
      vrmHeatsinkMat, // +X outward face with white diagonal stripes
      blackHeatsinkMat,
      blackHeatsinkMat,
      blackHeatsinkMat,
      blackHeatsinkMat,
      blackHeatsinkMat,
    ]
  );
  leftVrm.position.set(surfaceX + 0.012, 0.036, -mbD / 2 + 0.042);
  leftVrm.castShadow = true;
  leftVrm.receiveShadow = true;
  mbGroup.add(leftVrm);

  // Top VRM Heatsink (finned black aluminum)
  const topVrm = new THREE.Mesh(
    new THREE.BoxGeometry(0.020, 0.020, 0.068),
    blackHeatsinkMat
  );
  topVrm.position.set(surfaceX + 0.010, mbH / 2 - 0.014, -0.014);
  topVrm.castShadow = true;
  mbGroup.add(topVrm);

  // 8-Pin EPS CPU Power Connector (Top-Left)
  const eps8Pin = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.011, 0.022),
    plasticBlackMat
  );
  eps8Pin.position.set(surfaceX + 0.006, mbH / 2 - 0.009, -0.074);
  mbGroup.add(eps8Pin);

  // Row of VRM Chokes & Solid Capacitors between Left VRM and CPU Socket
  for (let i = 0; i < 8; i++) {
    const cy = 0.088 - i * 0.0135;
    const choke = new THREE.Mesh(
      new THREE.BoxGeometry(0.005, 0.008, 0.008),
      new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.45, metalness: 0.5 })
    );
    choke.position.set(surfaceX + 0.0025, cy, -0.048);
    mbGroup.add(choke);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0024, 0.0024, 0.006, 12),
      silverMetalMat
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.set(surfaceX + 0.003, cy - 0.003, -0.038);
    mbGroup.add(cap);
  }

  // --- 4. Detailed AMD AM5 LGA 1718 CPU Socket & Retention Brackets ---
  const socketGroup = new THREE.Group();
  socketGroup.position.set(surfaceX, 0.036, 0.004);
  mbGroup.add(socketGroup);

  // Black plastic AM5 cooler retention brackets (Top & Bottom) with chrome screws
  [-0.036, 0.036].forEach((by) => {
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, 0.009, 0.056),
      plasticBlackMat
    );
    bracket.position.set(0.0035, by, 0);
    socketGroup.add(bracket);

    [-0.022, 0.022].forEach((sz) => {
      const screw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0026, 0.0026, 0.008, 12),
        silverMetalMat
      );
      screw.rotation.z = Math.PI / 2;
      screw.position.set(0.0042, by, sz);
      socketGroup.add(screw);
    });
  });

  // Silver ILM Outer Frame (4 perimeter bars leaving open pin bed in center)
  const frameT = 0.0045;
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(frameT, 0.008, 0.044), silverMetalMat);
  frameTop.position.set(0.0025, 0.022, 0);
  socketGroup.add(frameTop);

  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(frameT, 0.008, 0.044), silverMetalMat);
  frameBot.position.set(0.0025, -0.022, 0);
  socketGroup.add(frameBot);

  const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(frameT, 0.036, 0.007), silverMetalMat);
  frameLeft.position.set(0.0025, 0, -0.0185);
  socketGroup.add(frameLeft);

  const frameRight = new THREE.Mesh(new THREE.BoxGeometry(frameT, 0.036, 0.007), silverMetalMat);
  frameRight.position.set(0.0025, 0, 0.0185);
  socketGroup.add(frameRight);

  // Recessed LGA 1718 Gold/Gray Pin Matrix
  const pinBedMat = new THREE.MeshStandardMaterial({
    map: createLGA1718PinGridTexture(),
    roughness: 0.35,
    metalness: 0.65,
  });
  const pinBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.0025, 0.030, 0.030),
    pinBedMat
  );
  pinBed.position.set(0.0015, 0, 0);
  socketGroup.add(pinBed);

  // Chrome Retention Load Lever on right side of socket
  const lever = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0011, 0.0011, 0.054, 10),
    silverMetalMat
  );
  lever.position.set(0.0045, -0.002, 0.026);
  socketGroup.add(lever);

  // --- 5. 2x DDR5 DIMM Memory Slots (Exact B650M-HDV/M.2 Layout) ---
  [0.068, 0.081].forEach((dz) => {
    const dimm = new THREE.Mesh(
      new THREE.BoxGeometry(0.0085, 0.134, 0.0075),
      plasticBlackMat
    );
    dimm.position.set(surfaceX + 0.0042, 0.036, dz);
    dimm.castShadow = true;
    mbGroup.add(dimm);

    // Top & bottom retention latches
    [-0.070, 0.070].forEach((ly) => {
      const latch = new THREE.Mesh(
        new THREE.BoxGeometry(0.010, 0.006, 0.008),
        plasticBlackMat
      );
      latch.position.set(surfaceX + 0.005, 0.036 + ly, dz);
      mbGroup.add(latch);
    });
  });

  // --- 6. 24-Pin ATX & Front USB Headers (Right Edge) ---
  const atx24 = new THREE.Mesh(
    new THREE.BoxGeometry(0.013, 0.052, 0.012),
    plasticBlackMat
  );
  atx24.position.set(surfaceX + 0.0065, 0.032, mbD / 2 - 0.011);
  mbGroup.add(atx24);

  const usb3Header = new THREE.Mesh(
    new THREE.BoxGeometry(0.011, 0.025, 0.009),
    plasticBlackMat
  );
  usb3Header.position.set(surfaceX + 0.0055, -0.018, mbD / 2 - 0.011);
  mbGroup.add(usb3Header);

  // --- 7. Blazing M.2 Heatsink & Steel-Armored Primary PCIe x16 Slot ---
  const m2Heatsink = new THREE.Mesh(
    new THREE.BoxGeometry(0.011, 0.021, 0.108),
    blackHeatsinkMat
  );
  m2Heatsink.position.set(surfaceX + 0.0055, -0.022, -0.022);
  m2Heatsink.castShadow = true;
  mbGroup.add(m2Heatsink);

  // Steel-Armored Primary PCIe 5.0 x16 Slot
  const pciePrimary = new THREE.Mesh(
    new THREE.BoxGeometry(0.009, 0.009, 0.130),
    silverMetalMat
  );
  pciePrimary.position.set(surfaceX + 0.0045, -0.042, -0.020);
  pciePrimary.castShadow = true;
  mbGroup.add(pciePrimary);

  // --- 8. Lower Board Details (CMOS Battery, M.2 WiFi, Audio Caps, PCH Heatsink, Bottom PCIe) ---
  // Silver CR2032 CMOS Battery
  const cmosHolder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.003, 24),
    plasticBlackMat
  );
  cmosHolder.rotation.z = Math.PI / 2;
  cmosHolder.position.set(surfaceX + 0.0015, -0.068, -0.058);
  mbGroup.add(cmosHolder);

  const cmosBattery = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0095, 0.0095, 0.0035, 24),
    silverMetalMat
  );
  cmosBattery.rotation.z = Math.PI / 2;
  cmosBattery.position.set(surfaceX + 0.002, -0.068, -0.058);
  mbGroup.add(cmosBattery);

  // M.2 WiFi Slot & Short PCIe x1 Slot
  const m2Wifi = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.016, 0.022),
    plasticBlackMat
  );
  m2Wifi.position.set(surfaceX + 0.002, -0.072, -0.088);
  mbGroup.add(m2Wifi);

  const pcieX1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.007, 0.026),
    plasticBlackMat
  );
  pcieX1.position.set(surfaceX + 0.004, -0.086, -0.072);
  mbGroup.add(pcieX1);

  // 4 Gold Audio Capacitors (Bottom-Left)
  [
    [-0.092, -0.088],
    [-0.092, -0.078],
    [-0.102, -0.088],
    [-0.102, -0.078],
  ].forEach(([ay, az]) => {
    const audioCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0032, 0.0032, 0.007, 14),
      goldCapMat
    );
    audioCap.rotation.z = Math.PI / 2;
    audioCap.position.set(surfaceX + 0.0035, ay, az);
    mbGroup.add(audioCap);
  });

  // Exposed Super I/O Chip in Center-Bottom
  const superIoChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.0025, 0.015, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x22252c, roughness: 0.35 })
  );
  superIoChip.position.set(surfaceX + 0.0012, -0.072, 0.004);
  mbGroup.add(superIoChip);

  // Compact Square Black Finned Chipset Heatsink (Bottom-Right)
  const pchHeatsink = new THREE.Mesh(
    new THREE.BoxGeometry(0.010, 0.044, 0.044),
    blackHeatsinkMat
  );
  pchHeatsink.position.set(surfaceX + 0.005, -0.076, 0.076);
  pchHeatsink.castShadow = true;
  mbGroup.add(pchHeatsink);

  // Horizontal fin grooves on PCH Heatsink
  for (let f = 0; f < 6; f++) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, 0.002, 0.042),
      new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.4 })
    );
    fin.position.set(surfaceX + 0.005, -0.059 - f * 0.0068, 0.076);
    mbGroup.add(fin);
  }

  // Full-Length Bottom Black PCIe x16 Slot
  const pcieBottom = new THREE.Mesh(
    new THREE.BoxGeometry(0.0085, 0.0085, 0.130),
    plasticBlackMat
  );
  pcieBottom.position.set(surfaceX + 0.0042, -0.104, -0.020);
  mbGroup.add(pcieBottom);

  // Bottom Edge Pin Headers (USB 2.0, Front Audio, Front Panel, Fan Headers)
  [-0.088, -0.056, -0.024, 0.018, 0.052, 0.086].forEach((hz) => {
    const hdr = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, 0.006, 0.016),
      plasticBlackMat
    );
    hdr.position.set(surfaceX + 0.0035, -mbH / 2 + 0.006, hz);
    mbGroup.add(hdr);
  });

  // --- 9. Component Snap-Point Anchors ---
  const mbAnchors = new THREE.Group();
  mbAnchors.name = 'Motherboard_Anchors';
  mbGroup.add(mbAnchors);

  const addMbAnchor = (name, x, y, z) => {
    const pt = new THREE.Object3D();
    pt.name = name;
    pt.position.set(x, y, z);
    mbAnchors.add(pt);
  };

  addMbAnchor('Anchor_CPU_Socket', surfaceX + 0.004, 0.036, 0.004);
  addMbAnchor('Anchor_PCIe_x16_1', surfaceX + 0.009, -0.042, -0.020);
  addMbAnchor('Anchor_RAM_Slots', surfaceX + 0.008, 0.036, 0.0745);

  // Expose exact DDR5 DIMM socket count (2 slots on B650M-HDV/M.2) & Z-offsets around Anchor_RAM_Slots
  mbGroup.userData.ramSlots = {
    count: 2,
    offsetsZ: [-0.0065, 0.0065],
    recommended2StickIndices: [0, 1],
  };

  return mbGroup;
};