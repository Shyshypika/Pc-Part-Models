// PCPARTS/msi-mpg-a1000gs.js — MSI MPG A1000GS PCIE5 II (1000W 80+ Gold, ATX 3.1 Modular PSU)

function createMSIDragonSideTexture() {
  const width = 512;
  const height = 280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, width, height);

  // Left vertical MPG nameplate block
  ctx.fillStyle = '#1c1f25';
  ctx.fillRect(14, 16, 94, height - 32);
  ctx.strokeStyle = '#333842';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 16, 94, height - 32);

  ctx.save();
  ctx.translate(54, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '900 54px "Arial Black", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MPG', 0, -4);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 12px "Segoe UI", Arial, sans-serif';
  ctx.fillText('MSI PERFORMANCE GAMING', 0, 26);
  ctx.restore();

  // Diagonal stamped rib stripes across the right half
  ctx.strokeStyle = '#0b0c0e';
  ctx.lineWidth = 10;
  for (let i = 0; i < 6; i++) {
    const startX = 210 + i * 44;
    ctx.beginPath();
    ctx.moveTo(startX, 18);
    ctx.lineTo(startX + 110, height - 18);
    ctx.stroke();
  }

  // Stylized silver MSI Dragon silhouette on lower-mid left
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(148, 250);
  ctx.lineTo(136, 200);
  ctx.lineTo(148, 155);
  ctx.lineTo(132, 125);
  ctx.lineTo(156, 108);
  ctx.lineTo(145, 78);
  ctx.lineTo(175, 92);
  ctx.lineTo(192, 68);
  ctx.lineTo(205, 102);
  ctx.lineTo(234, 114);
  ctx.lineTo(212, 134);
  ctx.lineTo(238, 154);
  ctx.lineTo(208, 168);
  ctx.lineTo(222, 205);
  ctx.lineTo(194, 212);
  ctx.lineTo(198, 250);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createMSIModularPanelTexture() {
  const width = 1024;
  const height = 580;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, width, height);

  // Top "MSI PERFORMANCE GAMING" branding & emblem
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(385, 96, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(368, 112);
  ctx.lineTo(395, 76);
  ctx.lineTo(404, 112);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MSI PERFORMANCE GAMING', 425, 96);

  // Port silkscreen labels & bracket lines
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';

  // Left: 12V-2x6 labels
  ctx.fillText('12V-2x6', 54, 224);
  ctx.fillText('12V-2x6', 54, 496);

  // Mid-top: CPU / PCIe
  ctx.fillText('CPU / PCIe', 200, 224);

  // Mid-bottom: CPU / PCIe bracket
  ctx.beginPath();
  ctx.moveTo(198, 466);
  ctx.lineTo(198, 494);
  ctx.lineTo(445, 494);
  ctx.lineTo(445, 466);
  ctx.stroke();
  ctx.fillStyle = '#14161a';
  ctx.fillRect(262, 480, 118, 24);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('CPU / PCIe', 272, 494);

  // Right-top: SATA / Peripheral bracket
  ctx.beginPath();
  ctx.moveTo(548, 248);
  ctx.lineTo(548, 222);
  ctx.lineTo(950, 222);
  ctx.lineTo(950, 248);
  ctx.stroke();
  ctx.fillStyle = '#14161a';
  ctx.fillRect(658, 210, 185, 24);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('SATA / Peripheral', 668, 224);

  // Right-bottom: ATX 24-pin bracket
  ctx.beginPath();
  ctx.moveTo(525, 466);
  ctx.lineTo(525, 494);
  ctx.lineTo(960, 494);
  ctx.lineTo(960, 466);
  ctx.stroke();
  ctx.fillStyle = '#14161a';
  ctx.fillRect(715, 480, 56, 24);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('ATX', 725, 494);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds a modular socket housing with individual recessed pin cavities
 */
function createModularSocketBlock(cols, rows, pitch, matBody, matPin) {
  const group = new THREE.Group();
  const w = cols * pitch + 0.0032;
  const h = rows * pitch + 0.0032;
  const d = 0.0065;

  const housing = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matBody);
  housing.castShadow = true;
  group.add(housing);

  const cellGeo = new THREE.BoxGeometry(pitch * 0.68, pitch * 0.68, 0.002);
  const pinGeo = new THREE.CylinderGeometry(0.00045, 0.00045, 0.003, 8);
  pinGeo.rotateX(Math.PI / 2);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = (c - (cols - 1) / 2) * pitch;
      const py = ((rows - 1) / 2 - r) * pitch;

      const cell = new THREE.Mesh(cellGeo, matBody);
      cell.position.set(px, py, d / 2 + 0.0008);
      group.add(cell);

      const pin = new THREE.Mesh(pinGeo, matPin);
      pin.position.set(px, py, d / 2 + 0.0004);
      group.add(pin);
    }
  }
  return group;
}

/**
 * Builds the MSI MPG A1000GS PCIE5 II (1000W 80+ Gold, ATX 3.1)
 * Dimensions: 150mm D x 150mm W x 86mm H (1 unit = 1 meter)
 * Local Orientation:
 *   +X = Fan intake grille (faces outward in NZXT H9 Flow dual-chamber rear mount)
 *   -X = Side MPG Dragon nameplate (visible from rear-right side panel)
 *   +Z = Modular DC cable output wall (12V-2x6, CPU/PCIe, SATA, ATX)
 *   -Z = Rear AC mains inlet + power rocker + Zero Fan button
 */
window.createMSIMPGA1000GS = function () {
  const psuGroup = new THREE.Group();
  psuGroup.name = 'MSI_MPG_A1000GS_PSU';

  const lenZ = 0.150; // 150mm depth
  const widY = 0.150; // 150mm width (vertical when mounted on side in H9 Flow)
  const hgtX = 0.086; // 86mm ATX height

  // --- Materials ---
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    roughness: 0.44,
    metalness: 0.58,
  });

  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    roughness: 0.65,
    metalness: 0.25,
  });

  const socketPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x0e1013,
    roughness: 0.42,
    metalness: 0.12,
  });

  const brassPinMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.25,
    metalness: 0.9,
  });

  const sideBrandingMat = new THREE.MeshStandardMaterial({
    map: createMSIDragonSideTexture(),
    roughness: 0.42,
    metalness: 0.45,
  });

  const modularFaceMat = new THREE.MeshStandardMaterial({
    map: createMSIModularPanelTexture(),
    roughness: 0.45,
    metalness: 0.48,
  });

  // --- 1. Main Steel Enclosure Core (Recessed under fan grille) ---
  const innerCore = new THREE.Mesh(
    new THREE.BoxGeometry(hgtX - 0.008, widY - 0.004, lenZ - 0.004),
    darkRecessMat
  );
  innerCore.position.x = -0.003;
  innerCore.castShadow = true;
  innerCore.receiveShadow = true;
  psuGroup.add(innerCore);

  // Outer perimeter steel walls
  const topWall = new THREE.Mesh(new THREE.BoxGeometry(hgtX, 0.003, lenZ), chassisMat);
  topWall.position.y = widY / 2 - 0.0015;
  psuGroup.add(topWall);

  const botWall = new THREE.Mesh(new THREE.BoxGeometry(hgtX, 0.003, lenZ), chassisMat);
  botWall.position.y = -widY / 2 + 0.0015;
  psuGroup.add(botWall);

  // Side MPG Dragon Nameplate (-X face)
  const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.003, widY, lenZ), [
    chassisMat,
    sideBrandingMat,
    chassisMat,
    chassisMat,
    chassisMat,
    chassisMat,
  ]);
  sidePlate.position.x = -hgtX / 2 + 0.0015;
  psuGroup.add(sidePlate);

  // --- 2. Signature Diagonal Slotted Fan Intake Grille (+X Face) & 135mm FDB Fan ---
  const grilleX = hgtX / 2 - 0.0015;
  // Frame borders around the fan opening
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, lenZ), chassisMat);
  gTop.position.set(grilleX, widY / 2 - 0.006, 0);
  psuGroup.add(gTop);

  const gBot = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, lenZ), chassisMat);
  gBot.position.set(grilleX, -widY / 2 + 0.006, 0);
  psuGroup.add(gBot);

  const gFront = new THREE.Mesh(new THREE.BoxGeometry(0.003, widY, 0.012), chassisMat);
  gFront.position.set(grilleX, 0, lenZ / 2 - 0.006);
  psuGroup.add(gFront);

  const gRear = new THREE.Mesh(new THREE.BoxGeometry(0.003, widY, 0.012), chassisMat);
  gRear.position.set(grilleX, 0, -lenZ / 2 + 0.006);
  psuGroup.add(gRear);

  // Diagonal stamped steel louvers across the +X intake opening
  const louverGeo = new THREE.BoxGeometry(0.0028, 0.0048, 0.175);
  for (let i = -5; i <= 5; i++) {
    const louver = new THREE.Mesh(louverGeo, chassisMat);
    louver.position.set(grilleX, i * 0.013, 0);
    louver.rotation.x = 0.62;
    louver.castShadow = true;
    psuGroup.add(louver);
  }

  // Internal 135mm 9-Blade Rotor behind the grille
  const fanRotor = new THREE.Group();
  fanRotor.name = 'PSU_Fan_Rotor';
  fanRotor.position.set(grilleX - 0.012, 0, 0);
  psuGroup.add(fanRotor);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.014, 24),
    chassisMat
  );
  hub.rotation.z = Math.PI / 2;
  fanRotor.add(hub);

  const hubBadge = new THREE.Mesh(
    new THREE.CircleGeometry(0.017, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
  );
  hubBadge.rotation.y = Math.PI / 2;
  hubBadge.position.x = 0.0072;
  fanRotor.add(hubBadge);

  const bladeGeo = new THREE.BoxGeometry(0.0015, 0.015, 0.042);
  for (let b = 0; b < 9; b++) {
    const a = (b / 9) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.x = a;
    const blade = new THREE.Mesh(bladeGeo, socketPlasticMat);
    blade.position.set(0, 0, 0.043);
    blade.rotation.z = 0.48;
    holder.add(blade);
    fanRotor.add(holder);
  }

  // --- 3. Fully Modular DC Output Panel (+Z Face) ---
  const modWall = new THREE.Mesh(new THREE.BoxGeometry(hgtX, widY, 0.003), [
    chassisMat,
    chassisMat,
    chassisMat,
    chassisMat,
    modularFaceMat,
    chassisMat,
  ]);
  modWall.position.z = lenZ / 2 - 0.0015;
  psuGroup.add(modWall);

  const modZ = lenZ / 2 + 0.002;
  const pitch = 0.0042;

  // Dual Native 12V-2x6 (16-pin: 12 power + 4 sense) sockets on lower-X side
  [-0.014, 0.018].forEach((sy) => {
    const pcie5 = createModularSocketBlock(6, 2, 0.0032, socketPlasticMat, brassPinMat);
    pcie5.position.set(-0.024, sy, modZ);
    psuGroup.add(pcie5);
  });

  // 3x 8-Pin CPU / PCIe sockets
  [
    [-0.003,  0.018],
    [-0.003, -0.014],
    [ 0.014, -0.014],
  ].forEach(([sx, sy]) => {
    const cpuPcie = createModularSocketBlock(4, 2, pitch, socketPlasticMat, brassPinMat);
    cpuPcie.position.set(sx, sy, modZ);
    psuGroup.add(cpuPcie);
  });

  // 3x 6-Pin SATA / Peripheral sockets (upper-X row)
  [-0.022, -0.003, 0.016].forEach((sy) => {
    const sata = createModularSocketBlock(3, 2, pitch, socketPlasticMat, brassPinMat);
    sata.position.set(0.022, sy, modZ);
    psuGroup.add(sata);
  });

  // 24-Pin Motherboard ATX split sockets (10-pin + 18-pin)
  const atx10 = createModularSocketBlock(5, 2, pitch, socketPlasticMat, brassPinMat);
  atx10.position.set(0.005, -0.044, modZ);
  psuGroup.add(atx10);

  const atx18 = createModularSocketBlock(9, 2, pitch, socketPlasticMat, brassPinMat);
  atx18.position.set(0.025, -0.044, modZ);
  psuGroup.add(atx18);

  // --- 4. Rear AC Inlet, Rocker Switch & Zero Fan Button (-Z Face) ---
  const rearZ = -lenZ / 2 + 0.0015;
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(hgtX, widY, 0.003), chassisMat);
  rearWall.position.z = rearZ;
  psuGroup.add(rearWall);

  // IEC C14 AC Power Receptacle
  const acSocket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.006), socketPlasticMat);
  acSocket.position.set(-0.012, -0.032, -lenZ / 2 - 0.001);
  psuGroup.add(acSocket);

  // Main Power Rocker Switch
  const rockerSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.028, 0.007), darkRecessMat);
  rockerSwitch.position.set(-0.012, 0.008, -lenZ / 2 - 0.0015);
  psuGroup.add(rockerSwitch);

  // Zero Fan Mode Push Button
  const zeroFanBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 16),
    socketPlasticMat
  );
  zeroFanBtn.rotation.x = Math.PI / 2;
  zeroFanBtn.position.set(0.018, 0.036, -lenZ / 2 - 0.0015);
  psuGroup.add(zeroFanBtn);

  // --- 5. Fan Rotation Hook ---
  psuGroup.update = function (dt = 0.016) {
    fanRotor.rotation.x -= dt * 8.5;
  };

  return psuGroup;
};