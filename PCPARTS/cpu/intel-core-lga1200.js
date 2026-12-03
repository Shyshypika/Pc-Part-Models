(function (global) {
  'use strict';

  function createLga1200SubstrateTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Slate-teal PCB substrate
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#274252');
    grad.addColorStop(1, '#192c38');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Gold Pin-1 triangle
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(18, 494);
    ctx.lineTo(42, 494);
    ctx.lineTo(18, 470);
    ctx.closePath();
    ctx.fill();

    // Right margin laser code ("69000")
    ctx.save();
    ctx.translate(486, 395);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 18px monospace';
    ctx.fillText('69000', 0, 0);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createLga1200IHSTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.5, '#e2e8f0');
    grad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const intelBlue = '#2563eb';

    // Blue Intel oval swoosh
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(-0.15);
    ctx.strokeStyle = intelBlue;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 134, 66, 0, 0.22, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();

    // "intel" wordmark
    ctx.fillStyle = intelBlue;
    ctx.font = 'bold 82px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('intel', 252, 256);

    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('®', 352, 218);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createGoldContactsTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1b313f';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#eab308';
    for (let x = 18; x < 238; x += 8) {
      for (let y = 18; y < 238; y += 8) {
        if (x > 84 && x < 172 && y > 84 && y < 172) continue;
        ctx.fillRect(x, y, 4.5, 4.5);
      }
    }

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(92, 92, 72, 72);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createIntelCoreLga1200(options = {}) {
    const cpu = new THREE.Group();
    cpu.name = 'Intel_Core_LGA1200_CPU';

    const subThick = 0.0014;
    const subSize = 0.0375;

    const substrateMat = new THREE.MeshStandardMaterial({
      map: createLga1200SubstrateTexture(),
      roughness: 0.42,
      metalness: 0.25,
    });
    const bottomPadsMat = new THREE.MeshStandardMaterial({
      map: createGoldContactsTexture(),
      roughness: 0.30,
      metalness: 0.85,
    });
    const ihsTopMat = new THREE.MeshStandardMaterial({
      map: createLga1200IHSTexture(),
      roughness: 0.24,
      metalness: 0.86,
    });
    const nickelEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      roughness: 0.22,
      metalness: 0.90,
    });

    // 1. Slate-Teal PCB Substrate (+X front, -X underside gold pads)
    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(subThick, subSize, subSize),
      [substrateMat, bottomPadsMat, substrateMat, substrateMat, substrateMat, substrateMat]
    );
    substrate.castShadow = true;
    substrate.receiveShadow = true;
    cpu.add(substrate);

    // 2. Winged Nickel IHS Heatspreader (+X face carries the blue Intel logo)
    const ihsMain = new THREE.Mesh(
      new THREE.BoxGeometry(0.0024, 0.0315, 0.0315),
      [ihsTopMat, nickelEdgeMat, nickelEdgeMat, nickelEdgeMat, nickelEdgeMat, nickelEdgeMat]
    );
    ihsMain.position.x = 0.0018;
    ihsMain.castShadow = true;
    cpu.add(ihsMain);

    // Side retention ears along Z
    const ears = new THREE.Mesh(
      new THREE.BoxGeometry(0.0018, 0.011, 0.0355),
      nickelEdgeMat
    );
    ears.position.set(0.0014, 0, 0);
    cpu.add(ears);

    return cpu;
  }

  global.createIntelCoreLga1200 = createIntelCoreLga1200;
})(typeof window !== 'undefined' ? window : globalThis);