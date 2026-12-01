// PCPARTS/corsair-rs120-argb.js — Corsair RS120 ARGB 120mm PWM Fan (Hub-to-Base RGB Ring + Part-Owned setRGB)

function createRS120HubTexture(isWhite = false) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = isWhite ? '#e2e8f0' : '#2d3138';
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.48);
  if (isWhite) {
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.75, '#cbd5e1');
    grad.addColorStop(1, '#94a3b8');
  } else {
    grad.addColorStop(0, '#454b56');
    grad.addColorStop(0.75, '#25282e');
    grad.addColorStop(1, '#14161a');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isWhite ? 'rgba(100, 116, 139, 0.45)' : 'rgba(12, 14, 18, 0.72)';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.quadraticCurveTo(56, 18, 108, 42);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function createSweptFanBladeGeometry(hubR, tipR, chord, twistRad) {
  const radSegs = 10;
  const chordSegs = 6;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= radSegs; i++) {
    const v = i / radSegs;
    const r = hubR + (tipR - hubR) * v;
    const sweep = Math.sin(v * Math.PI * 0.72) * 0.58;
    const pitch = 0.68 - v * 0.24 + twistRad;
    const localChord = chord * (0.72 + 0.36 * Math.sin(v * Math.PI * 0.85));

    for (let j = 0; j <= chordSegs; j++) {
      const u = j / chordSegs - 0.5;
      const camber = (0.25 - u * u) * 0.0028;
      const localC = u * localChord;
      const zOffset = localC * Math.sin(pitch) + camber * Math.cos(pitch);
      const tangOffset = localC * Math.cos(pitch);
      const theta = sweep + tangOffset / Math.max(r, 0.01);

      positions.push(r * Math.cos(theta), r * Math.sin(theta), zOffset);
      uvs.push(j / chordSegs, v);
    }
  }

  const rowStride = chordSegs + 1;
  for (let i = 0; i < radSegs; i++) {
    for (let j = 0; j < chordSegs; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

window.createCorsairRS120ARGB = function (options = {}) {
  const isWhite = options.color === 'white';
  const size = 0.120;
  const half = size / 2;
  const depth = 0.025;
  const halfD = depth / 2;
  const outerR = 0.0565;
  const hubR = 0.0205;

  const fanGroup = new THREE.Group();
  fanGroup.name = 'Corsair_RS120_ARGB_Fan';

  const frameMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf1f5f9 : 0x131519,
    roughness: 0.42,
    metalness: 0.18,
  });

  const damperMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xcbd5e1 : 0x1c1f26,
    roughness: 0.78,
    metalness: 0.05,
  });

  // Unlit milky-white inner shroud liner (no outer RGB)
  const shroudLinerMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf8fafc : 0xdbe2ec,
    roughness: 0.35,
    metalness: 0.05,
  });

  // Dedicated RGB Material ONLY for the small ring between the rotor hub and stator base
  const hubBaseLedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.0,
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xe2e8f0 : 0x2a2e37,
    roughness: 0.30,
    metalness: 0.25,
    side: THREE.DoubleSide,
  });

  const hubCapMat = new THREE.MeshStandardMaterial({
    map: createRS120HubTexture(isWhite),
    roughness: 0.35,
    metalness: 0.28,
  });

  const screwSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.25,
    metalness: 0.85,
  });

  // 1. Outer Square Frame with Circular Bore
  const frameShape = new THREE.Shape();
  const cCut = 0.008;
  frameShape.moveTo(-half + cCut, -half);
  frameShape.lineTo(half - cCut, -half);
  frameShape.lineTo(half, -half + cCut);
  frameShape.lineTo(half, half - cCut);
  frameShape.lineTo(half - cCut, half);
  frameShape.lineTo(-half + cCut, half);
  frameShape.lineTo(-half, half - cCut);
  frameShape.lineTo(-half, -half + cCut);
  frameShape.closePath();

  const boreHole = new THREE.Path();
  boreHole.absarc(0, 0, outerR + 0.0012, 0, Math.PI * 2, true);
  frameShape.holes.push(boreHole);

  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: depth - 0.002,
    bevelEnabled: false,
    curveSegments: 36,
  });
  frameGeo.translate(0, 0, -(depth - 0.002) / 2);

  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;
  fanGroup.add(frameMesh);

  // 2. Non-Glowing Milky-White Inner Shroud Liner
  const linerShape = new THREE.Shape();
  linerShape.absarc(0, 0, outerR + 0.0012, 0, Math.PI * 2, false);
  const linerHole = new THREE.Path();
  linerHole.absarc(0, 0, outerR - 0.0014, 0, Math.PI * 2, true);
  linerShape.holes.push(linerHole);

  const linerGeo = new THREE.ExtrudeGeometry(linerShape, {
    depth: depth - 0.0025,
    bevelEnabled: false,
    curveSegments: 36,
  });
  linerGeo.translate(0, 0, -(depth - 0.0025) / 2);
  fanGroup.add(new THREE.Mesh(linerGeo, shroudLinerMat));

  // 3. 4x Corner Anti-Vibration Rubber Dampers & Mounting Bores
  const holeOffset = 0.0525;
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.017, depth + 0.0006), damperMat);
    pad.position.set(sx * holeOffset, sy * holeOffset, 0);
    fanGroup.add(pad);

    const boreRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0023, 0.0023, depth + 0.0008, 16),
      screwSteelMat
    );
    boreRing.rotation.x = Math.PI / 2;
    boreRing.position.set(sx * holeOffset, sy * holeOffset, 0);
    fanGroup.add(boreRing);
  });

  // 4. Rear Stator Motor Base & 4 Swept Support Struts (-Z Exhaust Side)
  const statorBase = new THREE.Mesh(
    new THREE.CylinderGeometry(hubR * 0.96, hubR * 0.96, 0.004, 28),
    frameMat
  );
  statorBase.rotation.x = Math.PI / 2;
  statorBase.position.z = -halfD + 0.003;
  fanGroup.add(statorBase);

  for (let s = 0; s < 4; s++) {
    const strutAngle = (s / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(outerR - hubR * 0.8, 0.0032, 0.0025),
      frameMat
    );
    const midR = (outerR + hubR * 0.8) / 2;
    strut.position.set(Math.cos(strutAngle) * midR, Math.sin(strutAngle) * midR, -halfD + 0.0022);
    strut.rotation.z = strutAngle + 0.18;
    fanGroup.add(strut);
  }

  // 5. Small RGB Diffuser Ring Nestled Directly Between the Rotor Hub and Stator Base
  const hubBaseRgbRing = new THREE.Mesh(
    new THREE.TorusGeometry(hubR + 0.0008, 0.0017, 12, 36),
    hubBaseLedMat
  );
  hubBaseRgbRing.position.z = -0.0068;
  fanGroup.add(hubBaseRgbRing);

  // 6. Spinning Rotor Assembly (Central Hub + 9 Swept AirGuide Blades)
  const rotorGroup = new THREE.Group();
  rotorGroup.name = 'Fan_Rotor';
  fanGroup.add(rotorGroup);

  const hubCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(hubR, hubR, 0.015, 32),
    [bladeMat, hubCapMat, bladeMat]
  );
  hubCyl.rotation.x = Math.PI / 2;
  hubCyl.position.z = 0.0022;
  hubCyl.castShadow = true;
  rotorGroup.add(hubCyl);

  const bladeGeo = createSweptFanBladeGeometry(hubR * 0.92, outerR - 0.0022, 0.0235, 0);
  for (let b = 0; b < 9; b++) {
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.rotation.z = (b / 9) * Math.PI * 2;
    blade.position.z = 0.0022;
    blade.castShadow = true;
    blade.receiveShadow = true;
    rotorGroup.add(blade);
  }

  // Part-owned RGB controller method (shared material updates master + all clones automatically)
  fanGroup.setRGB = function (colorInput, mode = 'solid') {
    if (mode === 'off') {
      hubBaseLedMat.color.setHex(0x1e222b);
      hubBaseLedMat.emissiveIntensity = 0;
    } else {
      const c = colorInput instanceof THREE.Color ? colorInput : new THREE.Color(colorInput);
      hubBaseLedMat.color.copy(c);
      hubBaseLedMat.emissive.copy(c);
      hubBaseLedMat.emissiveIntensity = 1.9;
    }
  };

  return fanGroup;
};