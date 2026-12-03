(function (global) {
  'use strict';

  function createIntelCoreI7SubstrateTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Classic dark-green organic PCB substrate
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#1e4635');
    grad.addColorStop(1, '#132e23');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle circuit traces
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 24; i < 488; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 16);
      ctx.lineTo(i, 496);
      ctx.stroke();
    }

    // Gold Pin-1 alignment triangle & edge test pads
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(18, 494);
    ctx.lineTo(44, 494);
    ctx.lineTo(18, 468);
    ctx.closePath();
    ctx.fill();

    for (let x = 90; x < 420; x += 18) {
      ctx.fillRect(x, 474, 9, 9);
      ctx.fillRect(474, x, 9, 9);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createIntelCoreI7IHSTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Brushed nickel IHS gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#eef2f6');
    grad.addColorStop(0.5, '#d8dee6');
    grad.addColorStop(1, '#bcc5d1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(71, 85, 105, 0.06)';
    for (let y = 0; y < 512; y += 3) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Black Intel oval swoosh
    ctx.save();
    ctx.translate(256, 180);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(0, 0, 122, 58, 0, 0.24, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();

    // "intel" lettering
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 74px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('intel', 252, 180);

    // "Core™ i7" lettering
    ctx.fillText('Core', 214, 312);
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('TM', 302, 290);
    ctx.font = 'italic bold 72px "Segoe UI", Arial, sans-serif';
    ctx.fillText('i7', 356, 312);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createGoldPadsTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#143326';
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

  function createIntelCoreI7(options = {}) {
    const cpu = new THREE.Group();
    cpu.name = 'Intel_Core_i7_CPU';

    const subThick = 0.0014;
    const subSize = 0.0375;

    const substrateMat = new THREE.MeshStandardMaterial({
      map: createIntelCoreI7SubstrateTexture(),
      roughness: 0.42,
      metalness: 0.2,
    });
    const bottomPadsMat = new THREE.MeshStandardMaterial({
      map: createGoldPadsTexture(),
      roughness: 0.30,
      metalness: 0.85,
    });
    const ihsTopMat = new THREE.MeshStandardMaterial({
      map: createIntelCoreI7IHSTexture(),
      roughness: 0.25,
      metalness: 0.86,
    });
    const nickelEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      roughness: 0.24,
      metalness: 0.90,
    });

    // 1. Dark Green PCB Substrate (+X front, -X underside gold pads)
    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(subThick, subSize, subSize),
      [substrateMat, bottomPadsMat, substrateMat, substrateMat, substrateMat, substrateMat]
    );
    substrate.castShadow = true;
    substrate.receiveShadow = true;
    cpu.add(substrate);

    // 2. Stepped Lower IHS Rim
    const ihsRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.0011, 0.0325, 0.0325),
      nickelEdgeMat
    );
    ihsRim.position.x = 0.0011;
    cpu.add(ihsRim);

    // 3. Upper Nickel IHS Cap (+X face carries the Core i7 print)
    const ihsCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.0016, 0.0290, 0.0290),
      [ihsTopMat, nickelEdgeMat, nickelEdgeMat, nickelEdgeMat, nickelEdgeMat, nickelEdgeMat]
    );
    ihsCap.position.x = 0.0022;
    ihsCap.castShadow = true;
    cpu.add(ihsCap);

    return cpu;
  }

  global.createIntelCoreI7 = createIntelCoreI7;
})(typeof window !== 'undefined' ? window : globalThis);