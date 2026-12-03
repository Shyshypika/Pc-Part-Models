/**
 * PCPARTS/cpu/intel-core-i9.js
 * Procedural Intel Core i9 9th Gen Processor (Three.js r147)
 * Drop-in compatible with Anchor_CPU_Socket
 */
(function (global) {
  'use strict';

  function createIntelSubstrateTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Classic Intel royal-blue circuit background
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#0071c5');
    grad.addColorStop(0.5, '#005a9e');
    grad.addColorStop(1, '#003c71');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // High-density microchip circuit blocks & traces
    ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
    ctx.lineWidth = 2;

    for (let x = 16; x < 496; x += 28) {
      for (let y = 16; y < 496; y += 28) {
        if ((x + y) % 56 === 0) {
          ctx.fillRect(x, y, 18, 12);
        } else {
          ctx.strokeRect(x + 2, y + 2, 14, 14);
        }
        ctx.beginPath();
        ctx.moveTo(x + 9, y + 14);
        ctx.lineTo(x + 9, y + 28);
        ctx.stroke();
      }
    }

    // Gold corner alignment triangle
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(22, 490);
    ctx.lineTo(44, 490);
    ctx.lineTo(22, 468);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createIntelIHSTexture(modelLabel, genLabel) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Brushed metallic silver IHS gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#f1f5f9');
    grad.addColorStop(0.45, '#e2e8f0');
    grad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fine horizontal brushed nickel texture lines
    ctx.fillStyle = 'rgba(100, 116, 139, 0.05)';
    for (let y = 0; y < 512; y += 3) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Subtle beveled inner border
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 464, 464);

    const intelBlue = '#0068b5';

    // Classic Intel oval swoosh
    ctx.save();
    ctx.translate(256, 168);
    ctx.rotate(-0.14);
    ctx.strokeStyle = intelBlue;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.ellipse(0, 0, 132, 66, 0, 0.22, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();

    // "intel" wordmark inside swoosh
    ctx.fillStyle = intelBlue;
    ctx.font = 'bold 76px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('intel', 252, 168);

    // Registered trademark symbol
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('®', 348, 132);

    // "CORE i9" heading
    ctx.fillStyle = intelBlue;
    ctx.font = 'bold 68px "Segoe UI", Arial, sans-serif';
    ctx.fillText(modelLabel, 250, 305);

    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('TM', 316, 280);

    // "9th Gen" subtitle
    ctx.fillStyle = '#005a9e';
    ctx.font = '600 54px "Segoe UI", Arial, sans-serif';
    ctx.fillText(genLabel, 256, 378);

    // Laser-etched batch code at bottom
    ctx.fillStyle = '#475569';
    ctx.font = '600 15px monospace';
    ctx.fillText('i9-9900K  SRG19  3.60GHz', 256, 444);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createGoldContactsTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#004b87';
    ctx.fillRect(0, 0, 256, 256);

    // Outer LGA gold contact pad grid
    ctx.fillStyle = '#eab308';
    for (let x = 18; x < 238; x += 8) {
      for (let y = 18; y < 238; y += 8) {
        if (x > 84 && x < 172 && y > 84 && y < 172) continue;
        ctx.fillRect(x, y, 4.5, 4.5);
      }
    }

    // Center SMD capacitor array
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(92, 92, 72, 72);
    ctx.fillStyle = '#d97706';
    for (let x = 98; x < 158; x += 14) {
      for (let y = 98; y < 158; y += 10) {
        ctx.fillRect(x, y, 8, 5);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createIntelCoreI9(options = {}) {
    const modelLabel = options.model || 'CORE i9';
    const genLabel = options.gen || '9th Gen';

    const cpu = new THREE.Group();
    cpu.name = 'Intel_Core_i9_CPU';

    // Real-world LGA package dimensions (~37.5mm x 37.5mm, oriented on X=0 socket plane)
    const subThick = 0.0014;
    const subSize = 0.0375;

    const substrateMat = new THREE.MeshStandardMaterial({
      map: createIntelSubstrateTexture(),
      roughness: 0.42,
      metalness: 0.25,
    });

    const bottomPadsMat = new THREE.MeshStandardMaterial({
      map: createGoldContactsTexture(),
      roughness: 0.30,
      metalness: 0.85,
    });

    const ihsTopMat = new THREE.MeshStandardMaterial({
      map: createIntelIHSTexture(modelLabel, genLabel),
      roughness: 0.24,
      metalness: 0.86,
    });

    const nickelEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      roughness: 0.22,
      metalness: 0.90,
    });

    // 1. Blue PCB Substrate Package
    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(subThick, subSize, subSize),
      [
        substrateMat,  // +X (front)
        bottomPadsMat, // -X (underside gold pads)
        substrateMat,
        substrateMat,
        substrateMat,
        substrateMat,
      ]
    );
    substrate.castShadow = true;
    substrate.receiveShadow = true;
    cpu.add(substrate);

    // 2. Nickel-Plated Copper IHS (Integrated Heat Spreader) + Side Retention Ears
    const ihsMain = new THREE.Mesh(
      new THREE.BoxGeometry(0.0024, 0.0315, 0.0315),
      [
        ihsTopMat,     // +X (stamped Intel Core i9 9th Gen face)
        nickelEdgeMat,
        nickelEdgeMat,
        nickelEdgeMat,
        nickelEdgeMat,
        nickelEdgeMat,
      ]
    );
    ihsMain.position.x = 0.0018;
    ihsMain.castShadow = true;
    cpu.add(ihsMain);

    // Side retention tabs (characteristic Intel IHS ears)
    const earGeo = new THREE.BoxGeometry(0.0018, 0.011, 0.0355);
    const ears = new THREE.Mesh(earGeo, nickelEdgeMat);
    ears.position.set(0.0014, 0, 0);
    cpu.add(ears);

    return cpu;
  }

  global.createIntelCoreI9 = createIntelCoreI9;
})(window);