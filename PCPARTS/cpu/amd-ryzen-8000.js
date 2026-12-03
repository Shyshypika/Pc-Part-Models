// PCPARTS/amd-ryzen-8000.js — Standalone AMD Ryzen 8000 Series AM5 Processor (40mm x 40mm, Works on file://)

function createRyzenIHSTexture(modelName = 'RYZEN 7 8700G') {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Brushed nickel-plated copper base
  ctx.fillStyle = '#c8ced6';
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed-metal grain
  for (let y = 0; y < size; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 35, 42, 0.06)';
    ctx.fillRect(0, y, size, 1);
  }

  // Soft bevel edge shading
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.25, size / 2, size / 2, size * 0.52);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(1, 'rgba(20,24,30,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Laser-etched dark gray markings (oriented to read upright when installed in AM5 socket)
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(-Math.PI / 2); // Align text vertically along motherboard orientation

  ctx.fillStyle = '#3b4048';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // AMD Logo + Arrow mark
  ctx.font = '800 40px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('AMD', -18, -56);

  // Geometric AMD corner bracket icon
  ctx.fillRect(42, -74, 24, 7);
  ctx.fillRect(59, -74, 7, 24);
  ctx.beginPath();
  ctx.moveTo(42, -50);
  ctx.lineTo(54, -62);
  ctx.lineTo(54, -50);
  ctx.closePath();
  ctx.fill();

  // RYZEN Branding
  ctx.font = '700 32px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText('RYZEN', 0, -14);

  // Specific 8000-series SKU (e.g., 8700G / 8600G / 8700F)
  ctx.font = '600 22px "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText(modelName, 0, 24);

  // Serial / Diffusion batch markings
  ctx.font = '500 13px monospace';
  ctx.fillStyle = '#4e545e';
  ctx.fillText('100-000001236', 0, 56);
  ctx.fillText('DIFFUSED IN TAIWAN', 0, 74);
  ctx.fillText('MADE IN MALAYSIA', 0, 90);

  // Micro QR DataMatrix block (top-left of IHS)
  ctx.fillStyle = '#3b4048';
  const qrX = -118;
  const qrY = -72;
  ctx.strokeStyle = '#3b4048';
  ctx.lineWidth = 3;
  ctx.strokeRect(qrX, qrY, 34, 34);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if ((r * 3 + c) % 2 === 0) {
        ctx.fillRect(qrX + 4 + c * 5, qrY + 4 + r * 5, 4, 4);
      }
    }
  }

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createRyzenSubstrateTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // AMD AM5 dark emerald-green fiberglass substrate
  ctx.fillStyle = '#18422d';
  ctx.fillRect(0, 0, size, size);

  // Subtle copper inner trace lines
  ctx.strokeStyle = '#1f5439';
  ctx.lineWidth = 2;
  for (let i = 16; i < size; i += 14) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Gold Pin-1 Alignment Triangle in bottom-left corner
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.moveTo(22, size - 22);
  ctx.lineTo(54, size - 22);
  ctx.lineTo(22, size - 54);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAM5OctopusIHSShape(outerSize = 0.0365) {
  // Creates the iconic AM5 8-tab "octopus" IHS silhouette in the YZ plane
  const h = outerSize / 2;
  const notchDepth = 0.0036;
  const tabW = 0.0052;
  const gapW = 0.0046;

  const shape = new THREE.Shape();
  // Start top-left corner and trace clockwise
  shape.moveTo(-h, h);

  // Top edge (2 cutouts between 3 tabs)
  shape.lineTo(-gapW - tabW / 2, h);
  shape.lineTo(-gapW - tabW / 2, h - notchDepth);
  shape.lineTo(-tabW / 2, h - notchDepth);
  shape.lineTo(-tabW / 2, h);
  shape.lineTo(tabW / 2, h);
  shape.lineTo(tabW / 2, h - notchDepth);
  shape.lineTo(gapW + tabW / 2, h - notchDepth);
  shape.lineTo(gapW + tabW / 2, h);
  shape.lineTo(h, h);

  // Right edge (2 cutouts between 3 tabs)
  shape.lineTo(h, gapW + tabW / 2);
  shape.lineTo(h - notchDepth, gapW + tabW / 2);
  shape.lineTo(h - notchDepth, tabW / 2);
  shape.lineTo(h, tabW / 2);
  shape.lineTo(h, -tabW / 2);
  shape.lineTo(h - notchDepth, -tabW / 2);
  shape.lineTo(h - notchDepth, -gapW - tabW / 2);
  shape.lineTo(h, -gapW - tabW / 2);
  shape.lineTo(h, -h);

  // Bottom edge (2 cutouts between 3 tabs)
  shape.lineTo(gapW + tabW / 2, -h);
  shape.lineTo(gapW + tabW / 2, -h + notchDepth);
  shape.lineTo(tabW / 2, -h + notchDepth);
  shape.lineTo(tabW / 2, -h);
  shape.lineTo(-tabW / 2, -h);
  shape.lineTo(-tabW / 2, -h + notchDepth);
  shape.lineTo(-gapW - tabW / 2, -h + notchDepth);
  shape.lineTo(-gapW - tabW / 2, -h);
  shape.lineTo(-h, -h);

  // Left edge (2 cutouts between 3 tabs)
  shape.lineTo(-h, -gapW - tabW / 2);
  shape.lineTo(-h + notchDepth, -gapW - tabW / 2);
  shape.lineTo(-h + notchDepth, -tabW / 2);
  shape.lineTo(-h, -tabW / 2);
  shape.lineTo(-h, tabW / 2);
  shape.lineTo(-h + notchDepth, tabW / 2);
  shape.lineTo(-h + notchDepth, gapW + tabW / 2);
  shape.lineTo(-h, gapW + tabW / 2);
  shape.closePath();

  return shape;
}

/**
 * Builds an AMD Ryzen 8000 Series AM5 Processor (40mm x 40mm)
 * Local orientation:
 *   +X = Top IHS face (faces cooler coldplate / tempered glass)
 *   -X = Bottom LGA 1718 gold contact pad face (sits in AM5 socket)
 */
window.createAMDRyzen8000 = function (options = {}) {
  const modelName = options.model || 'RYZEN 7 8700G';

  const pkgSize = 0.040;    // 40mm x 40mm AM5 package
  const subT = 0.0012;      // Green organic PCB thickness
  const ihsT = 0.0036;      // Thick AM5 nickel-plated copper IHS (3.6mm)

  const cpuGroup = new THREE.Group();
  cpuGroup.name = 'AMD_Ryzen_8000_CPU';

  // --- Materials ---
  const subTex = createRyzenSubstrateTexture();
  const subFrontMat = new THREE.MeshStandardMaterial({
    map: subTex,
    roughness: 0.42,
    metalness: 0.15,
  });
  const subEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x153a27,
    roughness: 0.5,
  });
  const goldLgaMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.25,
    metalness: 0.92,
  });

  const ihsSideMat = new THREE.MeshStandardMaterial({
    color: 0xb8bec7,
    roughness: 0.28,
    metalness: 0.88,
  });

  const ihsTopMat = new THREE.MeshStandardMaterial({
    map: createRyzenIHSTexture(modelName),
    roughness: 0.24,
    metalness: 0.86,
  });

  // --- 1. 40mm x 40mm Green Organic PCB Substrate ---
  const substrate = new THREE.Mesh(
    new THREE.BoxGeometry(subT, pkgSize, pkgSize),
    [
      subFrontMat, // +X top face
      goldLgaMat,  // -X bottom gold LGA contact pads
      subEdgeMat,
      subEdgeMat,
      subEdgeMat,
      subEdgeMat,
    ]
  );
  substrate.position.x = subT / 2;
  substrate.castShadow = true;
  substrate.receiveShadow = true;
  cpuGroup.add(substrate);

  // --- 2. Extruded AM5 8-Tab "Octopus" Nickel-Plated Copper IHS ---
  const ihsShape = createAM5OctopusIHSShape(0.0365);
  const ihsGeo = new THREE.ExtrudeGeometry(ihsShape, {
    depth: ihsT - 0.0004,
    bevelEnabled: true,
    bevelThickness: 0.0004,
    bevelSize: 0.0004,
    bevelSegments: 2,
  });

  // Rotate ExtrudeGeometry so extrusion depth runs along +X
  ihsGeo.rotateY(Math.PI / 2);

  // Normalize UVs on the +X top face so the laser-etched Ryzen text maps cleanly
  const posAttr = ihsGeo.attributes.position;
  const uvAttr = ihsGeo.attributes.uv;
  const half = 0.0369 / 2;
  for (let i = 0; i < posAttr.count; i++) {
    const z = posAttr.getZ(i);
    const y = posAttr.getY(i);
    uvAttr.setXY(i, (z + half) / (half * 2), (y + half) / (half * 2));
  }

  const ihsMesh = new THREE.Mesh(ihsGeo, [ihsTopMat, ihsSideMat]);
  ihsMesh.position.x = subT;
  ihsMesh.castShadow = true;
  ihsMesh.receiveShadow = true;
  cpuGroup.add(ihsMesh);

  // --- 3. Exposed Micro SMD Capacitors inside the IHS Perimeter Cutouts ---
  const smdCeramicMat = new THREE.MeshStandardMaterial({ color: 0x9c7a4c, roughness: 0.35, metalness: 0.4 });
  const smdSolderMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.2, metalness: 0.9 });

  const addSMD = (y, z, rot90 = false) => {
    const smd = new THREE.Mesh(
      new THREE.BoxGeometry(0.0007, rot90 ? 0.0014 : 0.0008, rot90 ? 0.0008 : 0.0014),
      smdCeramicMat
    );
    smd.position.set(subT + 0.00035, y, z);
    cpuGroup.add(smd);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.00072, rot90 ? 0.0016 : 0.00085, rot90 ? 0.00085 : 0.0016),
      smdSolderMat
    );
    pad.position.set(subT + 0.00034, y, z);
    cpuGroup.add(pad);
  };

  // Place tiny SMD capacitors in all 8 IHS cutouts (left, right, top, bottom)
  [-0.0048, 0.0048].forEach((offset) => {
    // Left & Right cutouts
    addSMD(offset - 0.0008, -0.0165, false);
    addSMD(offset + 0.0008, -0.0165, false);
    addSMD(offset - 0.0008, 0.0165, false);
    addSMD(offset + 0.0008, 0.0165, false);

    // Top & Bottom cutouts
    addSMD(0.0165, offset - 0.0008, true);
    addSMD(0.0165, offset + 0.0008, true);
    addSMD(-0.0165, offset - 0.0008, true);
    addSMD(-0.0165, offset + 0.0008, true);
  });

  // --- 4. Cooler Mounting Anchor on Top of the IHS ---
  const coolerAnchor = new THREE.Object3D();
  coolerAnchor.name = 'Anchor_CPU_Cooler';
  coolerAnchor.position.set(subT + ihsT, 0, 0);
  cpuGroup.add(coolerAnchor);

  return cpuGroup;
};