/**
 * PCPARTS/RAM-Memory/wd-blue-hdd.js
 * Procedural Western Digital WD Blue 3.5" SATA Desktop Hard Drive (WD10EZEX)
 * Three.js r147 — Real 3.5" HDD dimensions: 147mm (L) x 101.6mm (W) x 26.1mm (H)
 */
(function (global) {
  'use strict';

  function createWDBlueLabelTexture(capacity = '1.0TB') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');

    // Brushed stainless-steel top cover background outside the sticker
    const metalGrad = ctx.createLinearGradient(0, 0, 512, 768);
    metalGrad.addColorStop(0, '#d8dee6');
    metalGrad.addColorStop(0.5, '#e7ecf2');
    metalGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = metalGrad;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle brushed steel grain lines
    ctx.fillStyle = 'rgba(100, 116, 139, 0.06)';
    for (let y = 0; y < 768; y += 3) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Stamped circular spindle motor hub ring in center
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 405, 58, 0, Math.PI * 2);
    ctx.stroke();

    // White rounded rectangular WD label sticker
    const lx = 58;
    const ly = 56;
    const lw = 396;
    const lh = 656;
    const r = 34;

    const roundRectPath = (x, y, w, h, rad) => {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    };

    ctx.save();
    roundRectPath(lx, ly, lw, lh, r);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();
    ctx.clip();

    // Top WD Blue banner header
    ctx.fillStyle = '#0067b8';
    ctx.fillRect(lx, ly, lw, 132);

    // White "WD" logo pill at top-center
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx + 148, ly + 14, 100, 34);
    ctx.fillStyle = '#0067b8';
    ctx.font = '900 26px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WD', lx + 198, ly + 40);

    // Capacity ("1.0TB") & Model ("SATA / 64MB Cache / WD10EZEX")
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(capacity, lx + 22, ly + 108);

    ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
    ctx.fillText('SATA / 64MB Cache', lx + 196, ly + 84);
    ctx.font = 'bold 20px "Segoe UI", Arial, sans-serif';
    ctx.fillText('WD10EZEX', lx + 196, ly + 108);

    // Serial & regulatory barcode rows
    const drawBarcode = (bx, by, bw, bh) => {
      ctx.fillStyle = '#0f172a';
      let curX = bx;
      let idx = 0;
      while (curX < bx + bw) {
        const barW = (idx % 3 === 0) ? 3 : 1.5;
        ctx.fillRect(curX, by, barW, bh);
        curX += barW + ((idx % 2 === 0) ? 2 : 3.5);
        idx++;
      }
    };

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('S/N: WCC6Y5KL9281', lx + 22, ly + 158);
    drawBarcode(lx + 22, ly + 164, 240, 22);

    ctx.fillText('MDL: WD10EZEX - 08WN4A0', lx + 22, ly + 210);
    drawBarcode(lx + 22, ly + 216, 280, 22);

    ctx.font = '11px monospace';
    ctx.fillStyle = '#334155';
    ctx.fillText('WWN: 50014EE263E198C2', lx + 22, ly + 260);
    ctx.fillText('LBA: 1953525168   5VDC 0.65A', lx + 22, ly + 278);
    ctx.fillText('R/N: 771824       12VDC 0.50A', lx + 22, ly + 296);
    drawBarcode(lx + 22, ly + 312, 330, 24);

    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillStyle = '#1e293b';
    ctx.fillText('Do not cover any drive holes.', lx + 22, ly + 362);
    ctx.fillText('Product of Thailand', lx + 22, ly + 380);

    // Regulatory marks (CE, FC, RoHS)
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('CE   FC   RoHS', lx + 22, ly + 422);

    // Bottom WD Blue ribbon bar with globe icon
    const botY = ly + lh - 74;
    ctx.fillStyle = '#0067b8';
    ctx.fillRect(lx, botY, lw, 74);

    // Globe circle icon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(lx + 52, botY + 37, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(lx + 52, botY + 37, 10, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx + 30, botY + 37);
    ctx.lineTo(lx + 74, botY + 37);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('WD Blue™', lx + 92, botY + 36);
    ctx.font = '14px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#dbeafe';
    ctx.fillText('Desktop Hard Drive', lx + 92, botY + 56);

    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function createWDBlueHDD(options = {}) {
    const capacity = options.capacity || '1.0TB';
    const hdd = new THREE.Group();
    hdd.name = 'WD_Blue_35_SATA_HDD';

    // Real 3.5-inch HDD dimensions: 0.147m (Z length) x 0.1016m (X width) x 0.0261m (Y height)
    const lenZ = 0.147;
    const widX = 0.1016;
    const hgtY = 0.0261;

    const blackChassisMat = new THREE.MeshStandardMaterial({
      color: 0x181a1f,
      roughness: 0.45,
      metalness: 0.65,
    });

    const steelTopMat = new THREE.MeshStandardMaterial({
      map: createWDBlueLabelTexture(capacity),
      roughness: 0.26,
      metalness: 0.82,
    });

    const silverEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xd8dee6,
      roughness: 0.28,
      metalness: 0.88,
    });

    const pcbGreenMat = new THREE.MeshStandardMaterial({
      color: 0x0f3d2e,
      roughness: 0.5,
      metalness: 0.2,
    });

    const darkPlasticMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d10,
      roughness: 0.55,
      metalness: 0.12,
    });

    const goldPinMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.25,
      metalness: 0.92,
    });

    // 1. Cast Black Aluminum Base Chassis
    const baseBody = new THREE.Mesh(
      new THREE.BoxGeometry(widX, hgtY - 0.0025, lenZ),
      blackChassisMat
    );
    baseBody.position.y = hgtY * 0.5 - 0.0012;
    baseBody.castShadow = true;
    baseBody.receiveShadow = true;
    hdd.add(baseBody);

    // 2. Brushed Stainless-Steel Top Cover with WD Blue 1.0TB Label
    const topLid = new THREE.Mesh(
      new THREE.BoxGeometry(widX - 0.002, 0.0025, lenZ - 0.002),
      [
        silverEdgeMat,
        silverEdgeMat,
        steelTopMat, // +Y top face with WD Blue label
        blackChassisMat,
        silverEdgeMat,
        silverEdgeMat,
      ]
    );
    topLid.position.y = hgtY - 0.0012;
    topLid.castShadow = true;
    hdd.add(topLid);

    // 6 Stainless-steel Torx lid screws around the top perimeter
    const screwGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 12);
    [
      [-widX * 0.43, -lenZ * 0.44],
      [widX * 0.43, -lenZ * 0.44],
      [-widX * 0.43, 0],
      [widX * 0.43, 0],
      [-widX * 0.43, lenZ * 0.44],
      [widX * 0.43, lenZ * 0.44],
    ].forEach(([sx, sz]) => {
      const screw = new THREE.Mesh(screwGeo, silverEdgeMat);
      screw.position.set(sx, hgtY + 0.0002, sz);
      hdd.add(screw);
    });

    // Side M3 mounting screw holes (3 per side)
    const sideHoleGeo = new THREE.CylinderGeometry(0.0018, 0.0018, 0.001, 10);
    [-lenZ * 0.34, 0, lenZ * 0.34].forEach((hz) => {
      [-widX * 0.5 - 0.0002, widX * 0.5 + 0.0002].forEach((hx) => {
        const hole = new THREE.Mesh(sideHoleGeo, silverEdgeMat);
        hole.rotation.z = Math.PI / 2;
        hole.position.set(hx, hgtY * 0.42, hz);
        hdd.add(hole);
      });
    });

    // 3. Underside Green Controller PCB
    const bottomPcb = new THREE.Mesh(
      new THREE.BoxGeometry(widX * 0.84, 0.0016, lenZ * 0.62),
      pcbGreenMat
    );
    bottomPcb.position.set(0, 0.0012, lenZ * 0.14);
    hdd.add(bottomPcb);

    // 4. Rear SATA Power (15-pin), SATA Data (7-pin), and Jumper Header Block (+Z end)
    const connBaseY = 0.0055;
    const connZ = lenZ * 0.5 - 0.002;

    // 15-pin SATA Power L-blade
    const sataPowerHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.0055, 0.008),
      darkPlasticMat
    );
    sataPowerHousing.position.set(-0.022, connBaseY, connZ);
    const sataPowerPins = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.0012, 0.0075),
      goldPinMat
    );
    sataPowerPins.position.set(-0.022, connBaseY + 0.0012, connZ + 0.0008);
    hdd.add(sataPowerHousing, sataPowerPins);

    // 7-pin SATA Data L-blade
    const sataDataHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.0055, 0.008),
      darkPlasticMat
    );
    sataDataHousing.position.set(0.002, connBaseY, connZ);
    const sataDataPins = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, 0.0012, 0.0075),
      goldPinMat
    );
    sataDataPins.position.set(0.002, connBaseY + 0.0012, connZ + 0.0008);
    hdd.add(sataDataHousing, sataDataPins);

    // 8-pin Service/Jumper Shroud block on right
    const jumperBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.0065, 0.008),
      darkPlasticMat
    );
    jumperBlock.position.set(0.024, connBaseY, connZ);
    hdd.add(jumperBlock);

    return hdd;
  }

  global.createWDBlueHDD = createWDBlueHDD;
})(window);