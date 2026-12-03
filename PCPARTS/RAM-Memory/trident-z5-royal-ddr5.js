/**
 * PCPARTS/RAM-Memory/trident-z5-royal-ddr5.js
 * Procedural G.SKILL Trident Z5 Royal DDR5 Memory Module (Three.js r147)
 * Drop-in compatible with Anchor_RAM_Slots & system setRGB()
 */
(function (global) {
  'use strict';

  function createTridentRoyalSideTexture(isGold) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');

    // Mirror-polished Silver Chrome (black theme) or Royal Gold (white theme)
    const grad = ctx.createLinearGradient(0, 0, 512, 192);
    if (isGold) {
      grad.addColorStop(0, '#f5d98e');
      grad.addColorStop(0.35, '#fff3c4');
      grad.addColorStop(0.65, '#d4af37');
      grad.addColorStop(1, '#f3d078');
    } else {
      grad.addColorStop(0, '#e2e8f0');
      grad.addColorStop(0.35, '#ffffff');
      grad.addColorStop(0.65, '#cbd5e1');
      grad.addColorStop(1, '#f8fafc');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 192);

    // Signature sculpted swooping diagonal contour groove across the heatspreader
    ctx.strokeStyle = isGold ? 'rgba(120, 83, 18, 0.45)' : 'rgba(71, 85, 105, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 148);
    ctx.bezierCurveTo(180, 145, 295, 42, 512, 32);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 152);
    ctx.bezierCurveTo(180, 149, 295, 46, 512, 36);
    ctx.stroke();

    // "Trident Z5 Royal" italicized calligraphic script on upper-right wing
    ctx.save();
    ctx.fillStyle = isGold ? '#422006' : '#1e293b';
    ctx.font = 'italic 600 26px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'right';
    ctx.fillText('Trident Z5', 476, 86);
    ctx.font = 'italic 500 22px Georgia, "Times New Roman", serif';
    ctx.fillText('Royal', 462, 112);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createCrystallineLightbarTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 64);

    // Faceted crystalline Voronoi/diamond triangles for jewel-like light refraction
    const step = 16;
    for (let x = 0; x < 512; x += step) {
      for (let y = 0; y < 64; y += step) {
        const shade1 = 205 + ((x * 7 + y * 13) % 50);
        const shade2 = 175 + ((x * 11 + y * 5) % 65);

        ctx.fillStyle = `rgb(${shade1}, ${shade1}, 255)`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + step, y);
        ctx.lineTo(x + step * 0.5, y + step * 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = `rgb(${shade2}, ${shade2}, 245)`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + step * 0.5, y + step * 0.5);
        ctx.lineTo(x, y + step);
        ctx.closePath();
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createTridentZ5RoyalDDR5(options = {}) {
    const isGold = options.color === 'white'; // Silver mirror on black build, Royal Gold on white build
    const stick = new THREE.Group();
    stick.name = 'GSKILL_Trident_Z5_Royal_DDR5';

    // Real DDR5 DIMM dimensions oriented vertically along Y (length 0.133m), thickness along Z (0.0072m), height along X (0.044m)
    const stickLenY = 0.133;
    const stickHeightX = 0.042;
    const stickThickZ = 0.0072;

    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x111317,
      roughness: 0.5,
      metalness: 0.15,
    });

    const goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.25,
      metalness: 0.9,
    });

    const sidePlateMat = new THREE.MeshStandardMaterial({
      map: createTridentRoyalSideTexture(isGold),
      roughness: 0.14,
      metalness: 0.92,
    });

    const chromeMetalMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xf3d078 : 0xf1f5f9,
      roughness: 0.12,
      metalness: 0.95,
    });

    const crystalTex = createCrystallineLightbarTexture();
    const crystalRGBMat = new THREE.MeshStandardMaterial({
      map: crystalTex,
      bumpMap: crystalTex,
      bumpScale: 0.0012,
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.65,
      roughness: 0.18,
      metalness: 0.1,
    });

    // 1. Matte Black DDR5 PCB Core + Gold Edge Contact Fingers
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(stickHeightX - 0.004, stickLenY, 0.0016),
      pcbMat
    );
    pcb.position.x = 0.017;
    stick.add(pcb);

    // Bottom edge gold contact fingers (facing -X into DIMM slot)
    const pinStripTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.0032, stickLenY * 0.46, 0.0019),
      goldPinMat
    );
    pinStripTop.position.set(-0.0025, stickLenY * 0.25, 0);
    const pinStripBot = new THREE.Mesh(
      new THREE.BoxGeometry(0.0032, stickLenY * 0.46, 0.0019),
      goldPinMat
    );
    pinStripBot.position.set(-0.0025, -stickLenY * 0.25, 0);
    stick.add(pinStripTop, pinStripBot);

    // 2. Mirror-Polished CNC Aluminum Heatspreader Plates (+Z and -Z faces)
    const spreaderBody = new THREE.Mesh(
      new THREE.BoxGeometry(stickHeightX - 0.006, stickLenY - 0.003, stickThickZ),
      [
        chromeMetalMat, // +X top spine edge
        chromeMetalMat, // -X bottom edge
        chromeMetalMat, // +Y end
        chromeMetalMat, // -Y end
        sidePlateMat,   // +Z sculpted face with "Trident Z5 Royal"
        sidePlateMat,   // -Z sculpted face
      ]
    );
    spreaderBody.position.x = 0.0185;
    spreaderBody.castShadow = true;
    stick.add(spreaderBody);

    // 3. Signature Crystalline Jewel RGB Lightbar along outer spine (+X)
    const crystalBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.0065, stickLenY - 0.005, stickThickZ - 0.0008),
      crystalRGBMat
    );
    crystalBar.position.x = 0.0385;
    stick.add(crystalBar);

    // Faceted crystalline prisms protruding slightly along the lightbar for jewel sparkle
    const prismGeo = new THREE.OctahedronGeometry(0.0026, 0);
    for (let i = 0; i < 18; i++) {
      const py = -stickLenY * 0.44 + (i / 17) * (stickLenY * 0.88);
      const prism = new THREE.Mesh(prismGeo, crystalRGBMat);
      prism.position.set(0.0412, py, (i % 2 === 0 ? 1 : -1) * 0.0012);
      prism.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      stick.add(prism);
    }

    // Chrome top crown bridge rail over the upper half of the crystal lightbar (signature Trident Z5 Royal look)
    const crownRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.0024, stickLenY * 0.56, stickThickZ + 0.0004),
      chromeMetalMat
    );
    crownRail.position.set(0.0425, stickLenY * 0.16, 0);
    stick.add(crownRail);

    const crownPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.0045, 0.005, stickThickZ + 0.0004),
      chromeMetalMat
    );
    crownPillar.position.set(0.0405, -stickLenY * 0.11, 0);
    stick.add(crownPillar);

    // System RGB sync method
    stick.setRGB = (color, mode = 'solid') => {
      if (mode === 'off') {
        crystalRGBMat.emissiveIntensity = 0;
        crystalRGBMat.color.setHex(0xe2e8f0);
      } else {
        crystalRGBMat.color.copy(color);
        crystalRGBMat.emissive.copy(color);
        crystalRGBMat.emissiveIntensity = 1.65;
      }
    };

    return stick;
  }

  global.createTridentZ5RoyalDDR5 = createTridentZ5RoyalDDR5;
})(window);