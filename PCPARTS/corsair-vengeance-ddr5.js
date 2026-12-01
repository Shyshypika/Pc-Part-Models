// PCPARTS/corsair-vengeance-ddr5.js — Corsair VENGEANCE RGB DDR5 DIMM (RGB Tip Control + Part-Owned setRGB)

function createVengeanceSideTexture(isWhite = false) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isWhite ? '#eef1f5' : '#14161a';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = isWhite ? 'rgba(155, 165, 180, 0.38)' : 'rgba(42, 47, 56, 0.85)';
  ctx.lineWidth = 2;
  const triSize = 20;
  for (let row = 0; row < height / triSize + 1; row++) {
    for (let col = 0; col < width / triSize + 1; col++) {
      const x = col * triSize + (row % 2) * (triSize * 0.5);
      const y = row * triSize;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + triSize * 0.5, y + triSize * 0.86);
      ctx.lineTo(x - triSize * 0.5, y + triSize * 0.86);
      ctx.closePath();
      ctx.stroke();
    }
  }

  ctx.beginPath();
  ctx.moveTo(260, 75);
  ctx.lineTo(764, 75);
  ctx.lineTo(705, 315);
  ctx.lineTo(319, 315);
  ctx.closePath();
  ctx.fillStyle = isWhite ? '#cbd2dd' : '#090a0c';
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(282, 82);
  ctx.lineTo(742, 82);
  ctx.lineTo(688, 298);
  ctx.lineTo(336, 298);
  ctx.closePath();

  const plateGrad = ctx.createLinearGradient(282, 82, 742, 298);
  if (isWhite) {
    plateGrad.addColorStop(0.0, '#cfd5df');
    plateGrad.addColorStop(0.5, '#f8fafc');
    plateGrad.addColorStop(1.0, '#b8c0cc');
  } else {
    plateGrad.addColorStop(0.0, '#262b34');
    plateGrad.addColorStop(0.45, '#6c7584');
    plateGrad.addColorStop(0.55, '#3e4450');
    plateGrad.addColorStop(1.0, '#20242c');
  }
  ctx.fillStyle = plateGrad;
  ctx.fill();

  ctx.clip();
  for (let y = 82; y < 298; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(282, y, 460, 1.5);
  }
  ctx.restore();

  const title = 'VENGEANCE';
  ctx.fillStyle = isWhite ? '#181b20' : '#f1f5f9';
  ctx.font = '700 32px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const spacing = 34;
  const startX = width / 2 - ((title.length - 1) * spacing) / 2;
  for (let i = 0; i < title.length; i++) {
    ctx.fillText(title[i], startX + i * spacing, 190);
  }

  ctx.fillStyle = isWhite ? '#64748b' : '#646c7d';
  ctx.font = '700 24px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('DDR5', width / 2, 375);

  ctx.save();
  ctx.translate(975, 115);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = isWhite ? '#475569' : '#949ca8';
  ctx.font = '700 18px monospace';
  ctx.fillText('//RGB', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createVengeanceRainbowTexture() {
  const width = 512;
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0.0, '#38bdf8');
  grad.addColorStop(0.28, '#fde047');
  grad.addColorStop(0.56, '#67e8f9');
  grad.addColorStop(0.82, '#818cf8');
  grad.addColorStop(1.0, '#f43f8e');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(0, 0, width, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoldPinsTexture() {
  const width = 512;
  const height = 32;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0e1013';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#eab308';
  for (let x = 6; x < width - 6; x += 3.5) {
    if (x > width * 0.525 && x < width * 0.555) continue;
    ctx.fillRect(x, 2, 2.0, height - 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPrismZ(pointsXY, depthZ) {
  const shape = new THREE.Shape();
  shape.moveTo(pointsXY[0][0], pointsXY[0][1]);
  for (let i = 1; i < pointsXY.length; i++) {
    shape.lineTo(pointsXY[i][0], pointsXY[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depthZ,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -depthZ / 2);
  return geo;
}

window.createCorsairVengeanceDDR5 = function (options = {}) {
  const isWhite = options.color === 'white';

  const dimmLen = 0.13335;
  const halfLen = dimmLen / 2;
  const dimmT = 0.0076;

  const stickGroup = new THREE.Group();
  stickGroup.name = 'Corsair_Vengeance_RGB_DDR5_Stick';

  const sideTex = createVengeanceSideTexture(isWhite);
  const sideFaceMat = new THREE.MeshStandardMaterial({
    map: sideTex,
    roughness: 0.34,
    metalness: isWhite ? 0.25 : 0.68,
    side: THREE.DoubleSide,
  });

  const bodyMetalMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xeef1f5 : 0x14161a,
    roughness: 0.36,
    metalness: isWhite ? 0.25 : 0.65,
    side: THREE.DoubleSide,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x0e1013,
    roughness: 0.55,
    metalness: 0.15,
  });

  const pinsMat = new THREE.MeshStandardMaterial({
    map: createGoldPinsTexture(),
    roughness: 0.24,
    metalness: 0.90,
  });

  const rainbowTex = createVengeanceRainbowTexture();
  // Dedicated material ONLY for the RAM's top light-bar tip
  const rgbTipMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rainbowTex,
    emissiveMap: rainbowTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.45,
    roughness: 0.16,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  // 1. Black PCB Core & 288-Pin Gold Edge Connector
  const pcbCore = new THREE.Mesh(new THREE.BoxGeometry(0.032, dimmLen, 0.0014), pcbMat);
  pcbCore.position.set(0.0195, 0, 0);
  stickGroup.add(pcbCore);

  const goldEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.0045, dimmLen - 0.002, 0.0016),
    [pcbMat, pcbMat, pcbMat, pcbMat, pinsMat, pinsMat]
  );
  goldEdge.position.set(0.00225, 0, 0);
  stickGroup.add(goldEdge);

  // 2. Sculpted Trapezoidal Aluminum Heatspreader
  const botHalf = halfLen - 0.0038;
  const topHalf = halfLen + 0.0015;
  const spreaderPts = [
    [0.0055, -botHalf],
    [0.0220, -botHalf],
    [0.0250, -botHalf - 0.0025],
    [0.0335, -topHalf],
    [0.0355, -topHalf + 0.0015],
    [0.0392, -0.0360],
    [0.0392,  0.0360],
    [0.0355,  topHalf - 0.0015],
    [0.0335,  topHalf],
    [0.0250,  botHalf + 0.0025],
    [0.0220,  botHalf],
    [0.0055,  botHalf],
  ];

  const spreaderGeo = createPrismZ(spreaderPts, dimmT);
  const spPos = spreaderGeo.attributes.position;
  const spUv = spreaderGeo.attributes.uv;
  for (let i = 0; i < spPos.count; i++) {
    const x = spPos.getX(i);
    const y = spPos.getY(i);
    spUv.setXY(i, (y + topHalf) / (topHalf * 2), (x - 0.0055) / (0.0392 - 0.0055));
  }

  const heatspreader = new THREE.Mesh(spreaderGeo, [sideFaceMat, bodyMetalMat]);
  heatspreader.castShadow = true;
  heatspreader.receiveShadow = true;
  stickGroup.add(heatspreader);

  // 3. Sloped Panoramic Top RGB Light Diffuser Tip
  const rgbHalf = topHalf + 0.0012;
  const rgbPts = [
    [0.0348, -rgbHalf],
    [0.0388, -rgbHalf + 0.0010],
    [0.0448, -0.0340],
    [0.0448,  0.0340],
    [0.0388,  rgbHalf - 0.0010],
    [0.0348,  rgbHalf],
    [0.0388,  0.0360],
    [0.0388, -0.0360],
  ];

  const rgbGeo = createPrismZ(rgbPts, dimmT - 0.0004);
  const rgbPos = rgbGeo.attributes.position;
  const rgbUv = rgbGeo.attributes.uv;
  for (let i = 0; i < rgbPos.count; i++) {
    const y = rgbPos.getY(i);
    const z = rgbPos.getZ(i);
    rgbUv.setXY(i, (y + rgbHalf) / (rgbHalf * 2), (z + dimmT / 2) / dimmT);
  }

  const rgbTipBar = new THREE.Mesh(rgbGeo, rgbTipMat);
  rgbTipBar.name = 'RAM_RGB_Tip';
  stickGroup.add(rgbTipBar);

  // Part-owned RGB controller method (updates the RAM tip across master + cloned sticks)
  stickGroup.setRGB = function (colorInput, mode = 'solid') {
    if (mode === 'off') {
      rgbTipMat.map = null;
      rgbTipMat.emissiveMap = null;
      rgbTipMat.color.setHex(0xe2e8f0);
      rgbTipMat.emissiveIntensity = 0;
      rgbTipMat.needsUpdate = true;
    } else if (mode === 'rainbow') {
      const c = colorInput instanceof THREE.Color ? colorInput : new THREE.Color(colorInput);
      if (rgbTipMat.map !== rainbowTex) {
        rgbTipMat.map = rainbowTex;
        rgbTipMat.emissiveMap = rainbowTex;
        rgbTipMat.needsUpdate = true;
      }
      rgbTipMat.color.setHex(0xffffff);
      rgbTipMat.emissive.copy(c);
      rgbTipMat.emissiveIntensity = 1.45;
    } else {
      const c = colorInput instanceof THREE.Color ? colorInput : new THREE.Color(colorInput);
      if (rgbTipMat.map !== null) {
        rgbTipMat.map = null;
        rgbTipMat.emissiveMap = null;
        rgbTipMat.needsUpdate = true;
      }
      rgbTipMat.color.copy(c);
      rgbTipMat.emissive.copy(c);
      rgbTipMat.emissiveIntensity = 1.55;
    }
  };

  return stickGroup;
};