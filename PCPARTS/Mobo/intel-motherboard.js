/**
 * PCPARTS/Mobo/intel-motherboard.js
 * Procedural GIGABYTE Z890M GAMING X (Intel LGA 1851 Micro-ATX Motherboard)
 * Three.js r147 — Drop-in compatible with NZXT H9 Flow Anchor_Motherboard
 */
(function (global) {
  'use strict';

  function createGigabytePCBTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Deep matte black PCB base
    ctx.fillStyle = '#121417';
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle dark charcoal geometric trace lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const y = 40 + i * 13.5;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(430, y);
      ctx.lineTo(465, y + 28);
      ctx.lineTo(960, y + 28);
      ctx.stroke();
    }

    // Subtle dark grey diagonal styling bands on PCB
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.beginPath();
    ctx.moveTo(420, 560);
    ctx.lineTo(740, 880);
    ctx.lineTo(680, 940);
    ctx.lineTo(360, 620);
    ctx.closePath();
    ctx.fill();

    // Silkscreen markings matching Z890M GAMING X
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('GIGABYTE', 655, 515);

    ctx.font = 'bold 20px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Z890M GAMING X', 355, 675);

    ctx.font = '14px monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText('LGA1851  //  DDR5  //  PCIe 5.0', 355, 698);

    // White regulatory icons near PCH
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.strokeRect(660, 540, 34, 22);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText('FC  CE', 664, 556);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createIOShroudTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Brushed silver-white aluminum finish
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#eef2f6');
    grad.addColorStop(0.5, '#d8dee6');
    grad.addColorStop(1, '#e5e9f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fine brushed metal grain
    ctx.fillStyle = 'rgba(100, 116, 139, 0.06)';
    for (let y = 0; y < 512; y += 3) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Signature diagonal black "GAMING" slash across shroud
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#111317';
    ctx.fillRect(-340, -34, 680, 68);

    // Thin silver accent border lines
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-340, -38, 680, 3);
    ctx.fillRect(-340, 35, 680, 3);

    // "GAMING" tech lettering
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('G A M I N G', 0, 2);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createInnerVrmTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#dfe5ec';
    ctx.fillRect(0, 0, 256, 512);

    // Parallel machined heatsink grooves
    ctx.fillStyle = '#94a3b8';
    for (let x = 24; x < 235; x += 22) {
      ctx.fillRect(x, 20, 6, 472);
    }

    // Center badge plate with vertical GIGABYTE text
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(68, 120, 120, 270);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 120, 120, 270);

    ctx.save();
    ctx.translate(128, 255);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GIGABYTE', 0, 0);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createPchHeatsinkTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#dce2e9';
    ctx.fillRect(0, 0, 256, 256);

    // Diagonal white/silver stripe matching Z890M GAMING X PCH heatsink
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-180, -18, 360, 36);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-180, -22, 360, 3);
    ctx.fillRect(-180, 19, 360, 3);
    ctx.restore();

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('GIGABYTE', 24, 232);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createIntelMotherboard(options = {}) {
    const board = new THREE.Group();
    board.name = 'Gigabyte_Z890M_Gaming_X';

    // Micro-ATX footprint: 0.244m tall (Y) x 0.244m deep (Z), front face toward +X
    const pcbThickness = 0.0022;
    const boardH = 0.244;
    const boardD = 0.244;

    const pcbMat = new THREE.MeshStandardMaterial({
      map: createGigabytePCBTexture(),
      roughness: 0.52,
      metalness: 0.14,
    });

    const silverMetalMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.28,
      metalness: 0.78,
    });

    const ioShroudMat = new THREE.MeshStandardMaterial({
      map: createIOShroudTexture(),
      roughness: 0.30,
      metalness: 0.72,
    });

    const innerVrmMat = new THREE.MeshStandardMaterial({
      map: createInnerVrmTexture(),
      roughness: 0.30,
      metalness: 0.75,
    });

    const pchMat = new THREE.MeshStandardMaterial({
      map: createPchHeatsinkTexture(),
      roughness: 0.30,
      metalness: 0.75,
    });

    const darkPlasticMat = new THREE.MeshStandardMaterial({
      color: 0x15171c,
      roughness: 0.58,
      metalness: 0.12,
    });

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.24,
      metalness: 0.90,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9a74a,
      roughness: 0.28,
      metalness: 0.88,
    });

    const rgbMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });

    // 1. Main Matte Black Micro-ATX PCB
    const pcbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(pcbThickness, boardH, boardD),
      pcbMat
    );
    pcbMesh.castShadow = true;
    pcbMesh.receiveShadow = true;
    board.add(pcbMesh);

    // 2. Signature GIGABYTE Z890M GAMING X Silver/White VRM & I/O Armor
    // Outer Rear I/O Shroud with diagonal black "GAMING" band
    const ioShroud = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.104, 0.044),
      [
        ioShroudMat,    // +X (front face visible through case glass)
        silverMetalMat, // -X
        silverMetalMat, // +Y
        silverMetalMat, // -Y
        silverMetalMat, // +Z
        darkPlasticMat, // -Z (rear I/O edge)
      ]
    );
    ioShroud.position.set(0.015, 0.056, -0.095);
    ioShroud.castShadow = true;
    board.add(ioShroud);

    // Secondary Inner Silver VRM Heatsink Block ("GIGABYTE")
    const innerVrm = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.088, 0.026),
      [
        innerVrmMat,
        silverMetalMat,
        silverMetalMat,
        silverMetalMat,
        silverMetalMat,
        silverMetalMat,
      ]
    );
    innerVrm.position.set(0.012, 0.056, -0.058);
    innerVrm.castShadow = true;
    board.add(innerVrm);

    // Top VRM Heatsink with diagonal white stripe accent
    const topVrm = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.022, 0.082),
      silverMetalMat
    );
    topVrm.position.set(0.012, 0.106, -0.014);
    topVrm.castShadow = true;
    board.add(topVrm);

    // White accent bar on top VRM heatsink
    const topAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.0015, 0.005, 0.055),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    topAccent.position.set(0.0235, 0.106, -0.014);
    topAccent.rotation.x = 0.22;
    board.add(topAccent);

    // Subtle underglow LED strip tucked under VRM shroud
    const underglow = new THREE.Mesh(
      new THREE.BoxGeometry(0.002, 0.072, 0.004),
      rgbMat
    );
    underglow.position.set(0.004, 0.056, -0.044);
    board.add(underglow);

    // Chokes & Black Solid Capacitors around LGA 1851 Socket
    for (let i = 0; i < 9; i++) {
      const choke = new THREE.Mesh(
        new THREE.BoxGeometry(0.006, 0.0075, 0.0075),
        darkPlasticMat
      );
      choke.position.set(0.004, 0.018 + i * 0.009, -0.041);
      board.add(choke);
    }
    for (let i = 0; i < 6; i++) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0025, 0.0025, 0.006, 12),
        steelMat
      );
      cap.rotation.z = Math.PI / 2;
      cap.position.set(0.004, 0.090, -0.042 + i * 0.011);
      board.add(cap);
    }

    // 3. Rectangular Intel LGA 1851 Socket & ILM Retention Bracket
    const socketGroup = new THREE.Group();
    socketGroup.position.set(0.002, 0.048, -0.006);

    const socketSubstrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.003, 0.047, 0.038),
      darkPlasticMat
    );
    socketGroup.add(socketSubstrate);

    // Gold LGA pin array pad inside socket
    const pinArray = new THREE.Mesh(
      new THREE.BoxGeometry(0.0036, 0.036, 0.028),
      goldMat
    );
    socketGroup.add(pinArray);

    // Open-center steel ILM retention frame (4 rails around socket)
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.0048, 0.006, 0.043), steelMat);
    railTop.position.set(0.001, 0.023, 0);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.0048, 0.006, 0.043), steelMat);
    railBot.position.set(0.001, -0.023, 0);
    const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.0048, 0.052, 0.0055), steelMat);
    railLeft.position.set(0.001, 0, -0.019);
    const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.0048, 0.052, 0.0055), steelMat);
    railRight.position.set(0.001, 0, 0.019);
    socketGroup.add(railTop, railBot, railLeft, railRight);

    // Retention load lever arm along left edge
    const lever = new THREE.Mesh(
      new THREE.CylinderGeometry(0.00085, 0.00085, 0.056, 10),
      steelMat
    );
    lever.position.set(0.0025, 0.0, -0.023);
    socketGroup.add(lever);

    board.add(socketGroup);

    // 4. 4x All-Black DDR5 DIMM Slots (Right of CPU Socket)
    for (let i = 0; i < 4; i++) {
      const slotZ = 0.046 + i * 0.0085;
      const dimm = new THREE.Mesh(
        new THREE.BoxGeometry(0.0085, 0.132, 0.0044),
        darkPlasticMat
      );
      dimm.position.set(0.005, 0.042, slotZ);
      board.add(dimm);

      // Top retention latch clip
      const topClip = new THREE.Mesh(
        new THREE.BoxGeometry(0.010, 0.006, 0.0052),
        darkPlasticMat
      );
      topClip.position.set(0.0055, 0.109, slotZ);
      board.add(topClip);
    }

    // 5. Silver M.2 Thermal Guard Heatsink (Above Primary PCIe Slot)
    const m2Heatsink = new THREE.Mesh(
      new THREE.BoxGeometry(0.0075, 0.020, 0.092),
      silverMetalMat
    );
    m2Heatsink.position.set(0.0048, -0.003, -0.026);
    m2Heatsink.castShadow = true;
    board.add(m2Heatsink);

    // Decorative grooves on M.2 Thermal Guard
    for (let g = 0; g < 3; g++) {
      const groove = new THREE.Mesh(
        new THREE.BoxGeometry(0.001, 0.014, 0.003),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 })
      );
      groove.position.set(0.0088, -0.003, -0.056 + g * 0.007);
      board.add(groove);
    }

    // 6. White / Silver-Shielded Primary PCIe 5.0 x16 Slot + Lower Black PCIe x16 Slot
    const pcie5Slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, 0.0085, 0.120),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3, metalness: 0.65 })
    );
    pcie5Slot.position.set(0.006, -0.022, -0.028);
    board.add(pcie5Slot);

    // PCIe EZ-Latch silver button on right end of PCIe 5.0 slot
    const ezLatch = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.011, 0.010),
      silverMetalMat
    );
    ezLatch.position.set(0.0065, -0.022, 0.036);
    board.add(ezLatch);

    // Lower full-length black PCIe x16 slot
    const pcieLowerSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.010, 0.008, 0.120),
      darkPlasticMat
    );
    pcieLowerSlot.position.set(0.0055, -0.092, -0.028);
    board.add(pcieLowerSlot);

    // 7. Square Silver Z890 PCH Chipset Heatsink (Bottom Right)
    const pchHeatsink = new THREE.Mesh(
      new THREE.BoxGeometry(0.009, 0.048, 0.052),
      [
        pchMat,
        silverMetalMat,
        silverMetalMat,
        silverMetalMat,
        silverMetalMat,
        silverMetalMat,
      ]
    );
    pchHeatsink.position.set(0.0055, -0.062, 0.068);
    pchHeatsink.castShadow = true;
    board.add(pchHeatsink);

    // 8. Exposed CR2032 CMOS Battery + Bottom-Left Gold Audio Capacitors + Right-Angle SATA Ports
    const cmosHolder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0115, 0.0115, 0.0035, 24),
      darkPlasticMat
    );
    cmosHolder.rotation.z = Math.PI / 2;
    cmosHolder.position.set(0.0025, -0.048, -0.062);
    board.add(cmosHolder);

    const cmosCell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0095, 0.0095, 0.0042, 24),
      steelMat
    );
    cmosCell.rotation.z = Math.PI / 2;
    cmosCell.position.set(0.003, -0.048, -0.062);
    board.add(cmosCell);

    // Bottom-left silver corner bracket + 4 gold audio capacitors
    const audioCorner = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.026, 0.022),
      silverMetalMat
    );
    audioCorner.position.set(0.003, -0.045, -0.108);
    board.add(audioCorner);

    for (let a = 0; a < 4; a++) {
      const audioCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003, 0.003, 0.007, 14),
        goldMat
      );
      audioCap.rotation.z = Math.PI / 2;
      audioCap.position.set(0.004, -0.104 - (a % 2) * 0.008, -0.098 + Math.floor(a / 2) * 0.009);
      board.add(audioCap);
    }

    // 24-Pin ATX, Dual 8-Pin CPU EPS, and Right-Angle SATA Ports
    const atx24 = new THREE.Mesh(
      new THREE.BoxGeometry(0.013, 0.052, 0.011),
      darkPlasticMat
    );
    atx24.position.set(0.007, 0.022, 0.112);
    board.add(atx24);

    const eps8x2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.013, 0.011, 0.044),
      darkPlasticMat
    );
    eps8x2.position.set(0.007, 0.114, -0.068);
    board.add(eps8x2);

    // 4x Right-angle SATA ports along lower-right edge
    for (let s = 0; s < 2; s++) {
      const sataBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.011, 0.016, 0.014),
        darkPlasticMat
      );
      sataBlock.position.set(0.006, -0.068 - s * 0.022, 0.114);
      board.add(sataBlock);
    }

    // 9. Standardized Mount Anchors (CPU, RAM, M.2 SSD, PCIe GPU)
    const addAnchor = (name, x, y, z) => {
      const a = new THREE.Object3D();
      a.name = name;
      a.position.set(x, y, z);
      board.add(a);
      return a;
    };

    addAnchor('Anchor_CPU_Socket', 0.004, 0.048, -0.006);
    addAnchor('Anchor_RAM_Slots', 0.006, 0.042, 0.063);
    addAnchor('Anchor_M2_Slot', 0.005, -0.003, -0.026);
    addAnchor('Anchor_PCIe_Slot', 0.008, -0.022, -0.028);

    // Expose exact DDR5 DIMM socket count (4 slots on Z890M GAMING X) & Z-offsets around Anchor_RAM_Slots
    board.userData.ramSlots = {
      count: 4,
      offsetsZ: [-0.01275, -0.00425, 0.00425, 0.01275],
      recommended2StickIndices: [1, 3], // Slots A2 & B2
    };

    // RGB Sync Method
    board.setRGB = (color, mode = 'solid') => {
      if (mode === 'off') {
        rgbMat.emissiveIntensity = 0;
        rgbMat.color.setHex(0x1e293b);
      } else {
        rgbMat.color.copy(color);
        rgbMat.emissive.copy(color);
        rgbMat.emissiveIntensity = 1.4;
      }
    };

    return board;
  }

  global.createIntelMotherboard = createIntelMotherboard;
})(window);