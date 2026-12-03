// PCPARTS/pny-rtx-5090.js — PNY GeForce RTX 5090 32GB EPIC-X RGB OC (338mm x 140mm x 3.5-Slot, Works on file://)

function createPNYHubTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Brushed gunmetal circular rotor cap
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, '#3a3f4a');
  grad.addColorStop(0.75, '#1c1f26');
  grad.addColorStop(1, '#0f1115');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Outer metallic ring
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  // "PNY" Logo in center
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '800 44px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PNY', 128, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBackplateTexture() {
  const width = 1024;
  const height = 420;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Brushed matte black anodized aluminum backplate
  ctx.fillStyle = '#14161b';
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal brushed-metal lines
  for (let y = 0; y < height; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y, width, 1.5);
  }

  // Diagonal geometric accent lines matching PNY EPIC-X shroud
  ctx.strokeStyle = '#2a2f3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(260, 0);
  ctx.lineTo(390, height);
  ctx.moveTo(640, 0);
  ctx.lineTo(770, height);
  ctx.stroke();

  // "GEFORCE RTX 5090" branding on backplate
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 28px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GEFORCE RTX', 64, 72);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 42px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('5090', 64, 118);

  // PNY Emblem on right side of backplate
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '800 34px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('PNY', width - 56, height - 48);

  // Flow-through cooling vent slots on the right end
  ctx.fillStyle = '#090a0c';
  for (let x = 780; x < 960; x += 22) {
    ctx.fillRect(x, 60, 10, 220);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createGPUSideEdgeTexture() {
  const width = 1024;
  const height = 160;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#111317';
  ctx.fillRect(0, 0, width, height);

  // Center brushed silver/gunmetal plate
  ctx.fillStyle = '#252932';
  ctx.fillRect(280, 22, 460, 116);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GEFORCE RTX 5090', 60, 92);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 32px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('PNY', width - 64, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGPUBladeGeometry(hubR, tipR) {
  const radSegs = 8;
  const chordSegs = 5;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= radSegs; i++) {
    const v = i / radSegs;
    const r = hubR + (tipR - hubR) * v;
    const sweep = Math.sin(v * Math.PI * 0.7) * 0.52;
    const pitch = 0.62 - v * 0.22;
    const chord = 0.020 * (0.75 + 0.3 * Math.sin(v * Math.PI * 0.85));

    for (let j = 0; j <= chordSegs; j++) {
      const u = j / chordSegs - 0.5;
      const localC = u * chord;
      const yOffset = localC * Math.sin(pitch);
      const tangOffset = localC * Math.cos(pitch);
      const theta = sweep + tangOffset / Math.max(r, 0.01);

      positions.push(r * Math.cos(theta), yOffset, r * Math.sin(theta));
    }
  }

  const stride = chordSegs + 1;
  for (let i = 0; i < radSegs; i++) {
    for (let j = 0; j < chordSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds PNY GeForce RTX 5090 32GB EPIC-X RGB OC (338mm L x 140mm W x 68mm H)
 * Local orientation matching PCIe x16 Slot on Motherboard:
 *   +Z = Card Length (0 at rear PCIe I/O bracket -> +0.338m toward front of case)
 *   +X = Card Width outward from motherboard (0 at PCIe gold fingers -> +0.140m toward tempered glass)
 *   +Y = Backplate side (upward) | -Y = Triple-Fan Cooler Shroud side (downward)
 */
window.createPNYRtx5090 = function () {
  const gpuLen = 0.338;   // 338mm full triple-fan length
  const gpuW = 0.140;     // 140mm wide
  const gpuH = 0.068;     // 68mm thick (3.5-slot flagship cooler)

  const gpuGroup = new THREE.Group();
  gpuGroup.name = 'PNY_GeForce_RTX_5090';
  gpuGroup.userData.rgbMaterials = [];
  gpuGroup.userData.fanRotors = [];

  // --- Materials ---
  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x13151a,
    roughness: 0.36,
    metalness: 0.45,
  });

  const heatsinkFinMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.28,
    metalness: 0.88,
  });

  const backplateMat = new THREE.MeshStandardMaterial({
    map: createBackplateTexture(),
    roughness: 0.34,
    metalness: 0.65,
  });

  const sideEdgeMat = new THREE.MeshStandardMaterial({
    map: createGPUSideEdgeTexture(),
    roughness: 0.35,
    metalness: 0.55,
  });

  const chromeBracketMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    roughness: 0.22,
    metalness: 0.92,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x0e1013,
    roughness: 0.5,
  });

  const goldFingerMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.24,
    metalness: 0.92,
  });

  const hubCapMat = new THREE.MeshStandardMaterial({
    map: createPNYHubTexture(),
    roughness: 0.3,
    metalness: 0.5,
  });

  // Dynamic EPIC-X ARGB Light Material (updated live by System RGB Controller)
  const epicXLightMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.65,
    roughness: 0.15,
  });
  gpuGroup.userData.rgbMaterials.push(epicXLightMat);

  // --- 1. PCIe 5.0 x16 Edge Connector & Custom Black PCB ---
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW - 0.016, 0.002, gpuLen - 0.012),
    pcbMat
  );
  pcb.position.set(gpuW / 2 + 0.004, 0.006, gpuLen / 2);
  gpuGroup.add(pcb);

  const pcieFingers = new THREE.Mesh(
    new THREE.BoxGeometry(0.010, 0.0022, 0.089),
    goldFingerMat
  );
  pcieFingers.position.set(0.004, 0.006, 0.056);
  gpuGroup.add(pcieFingers);

  // --- 2. Triple-Slot Stainless Steel Rear I/O Bracket ---
  const ioBracket = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW + 0.006, gpuH - 0.006, 0.0018),
    chromeBracketMat
  );
  ioBracket.position.set(gpuW / 2, -gpuH / 2 + 0.010, 0.001);
  gpuGroup.add(ioBracket);

  // --- 3. Anodized Aluminum Backplate (+Y Top Face) ---
  const backplate = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW - 0.006, 0.0025, gpuLen - 0.004),
    [shroudMat, shroudMat, backplateMat, shroudMat, shroudMat, shroudMat]
  );
  backplate.position.set(gpuW / 2 + 0.003, 0.009, gpuLen / 2);
  backplate.castShadow = true;
  backplate.receiveShadow = true;
  gpuGroup.add(backplate);

  // --- 4. Dense Aluminum Heatsink Fin Stack ---
  const finStack = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW - 0.014, 0.042, gpuLen - 0.016),
    heatsinkFinMat
  );
  finStack.position.set(gpuW / 2 + 0.004, -0.016, gpuLen / 2);
  gpuGroup.add(finStack);

  // --- 5. Outer Sculpted Shroud & Side EPIC-X RGB Light Bar (+X Glass-Facing Edge) ---
  const sideCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.046, gpuLen - 0.004),
    [sideEdgeMat, shroudMat, shroudMat, shroudMat, shroudMat, shroudMat]
  );
  sideCover.position.set(gpuW - 0.001, -0.016, gpuLen / 2);
  gpuGroup.add(sideCover);

  // Glowing EPIC-X RGB Side Strip facing the Tempered Glass
  const sideRgbStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.0048, 0.0055, gpuLen * 0.68),
    epicXLightMat
  );
  sideRgbStrip.position.set(gpuW - 0.0005, 0.002, gpuLen * 0.50);
  gpuGroup.add(sideRgbStrip);

  // 12V-2x6 Power Connector Recessed Port on Top-Front Edge
  const powerPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.010, 0.022),
    new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: 0.6 })
  );
  powerPort.position.set(gpuW - 0.008, 0.004, 0.195);
  gpuGroup.add(powerPort);

  // --- 6. Bottom Cooler Shroud Faceplate (-Y) with 3x Axial Fans & EPIC-X RGB Arcs ---
  const bottomShroud = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW - 0.004, 0.014, gpuLen - 0.004),
    shroudMat
  );
  bottomShroud.position.set(gpuW / 2 + 0.003, -0.044, gpuLen / 2);
  bottomShroud.castShadow = true;
  gpuGroup.add(bottomShroud);

  // EPIC-X Signature Diagonal X-Cross RGB Bars & Fan Halo Rings on Bottom Shroud
  const fanZPositions = [0.062, 0.169, 0.276];
  const fanR = 0.047;
  const hubR = 0.018;
  const bladeGeo = createGPUBladeGeometry(hubR * 0.9, fanR - 0.002);

  fanZPositions.forEach((fz, idx) => {
    // Glowing EPIC-X ARGB Halo Ring around each 100mm fan
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(fanR + 0.0025, 0.0018, 10, 40),
      epicXLightMat
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(gpuW / 2 + 0.003, -0.0512, fz);
    gpuGroup.add(haloRing);

    // Spinning 9-Blade Axial Fan Rotor
    const rotor = new THREE.Group();
    rotor.position.set(gpuW / 2 + 0.003, -0.048, fz);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(hubR, hubR, 0.008, 28),
      [shroudMat, shroudMat, hubCapMat]
    );
    rotor.add(hub);

    for (let b = 0; b < 9; b++) {
      const blade = new THREE.Mesh(bladeGeo, shroudMat);
      blade.rotation.y = (b / 9) * Math.PI * 2;
      rotor.add(blade);
    }

    gpuGroup.add(rotor);
    gpuGroup.userData.fanRotors.push(rotor);

    // Signature EPIC-X Diagonal Light Bars between fans
    if (idx < 2) {
      const midZ = (fz + fanZPositions[idx + 1]) / 2;
      const diagBar = new THREE.Mesh(
        new THREE.BoxGeometry(gpuW * 0.72, 0.0022, 0.0032),
        epicXLightMat
      );
      diagBar.position.set(gpuW / 2 + 0.003, -0.0512, midZ);
      diagBar.rotation.y = idx === 0 ? 0.55 : -0.55;
      gpuGroup.add(diagBar);
    }
  });

  return gpuGroup;
};