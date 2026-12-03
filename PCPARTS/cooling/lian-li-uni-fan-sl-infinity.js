(function (global) {
  'use strict';

  function createInfinityMirrorTexture(isSideStrip = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = isSideStrip ? 64 : 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0.0, '#38bdf8');
    grad.addColorStop(0.35, '#818cf8');
    grad.addColorStop(0.7, '#e879f9');
    grad.addColorStop(1.0, '#22d3ee');

    ctx.strokeStyle = grad;

    if (isSideStrip) {
      // Layered concentric infinity-mirror rectangles for the side rails
      for (let i = 0; i < 4; i++) {
        const insetX = 8 + i * 14;
        const insetY = 6 + i * 6;
        ctx.lineWidth = Math.max(1.5, 4 - i * 0.7);
        ctx.globalAlpha = 1.0 - i * 0.22;
        ctx.strokeRect(
          insetX,
          insetY,
          canvas.width - insetX * 2,
          canvas.height - insetY * 2
        );
      }
    } else {
      // Concentric circular infinity-mirror rings for the center hub
      const cx = 128;
      const cy = 128;
      const radii = [114, 92, 70, 50, 32, 16];
      radii.forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(2, 6 - idx * 0.8);
        ctx.globalAlpha = 1.0 - idx * 0.14;
        ctx.stroke();
      });
    }

    ctx.globalAlpha = 1.0;
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createSweptBladeGeometry() {
    // 9-blade aerodynamic swept fan blade built via curved 2D airfoil profile + extruded pitch twist
    const shape = new THREE.Shape();
    shape.moveTo(0.0, 0.0);
    shape.bezierCurveTo(0.006, 0.008, 0.014, 0.022, 0.012, 0.036);
    shape.bezierCurveTo(0.006, 0.041, -0.005, 0.040, -0.011, 0.033);
    shape.bezierCurveTo(-0.013, 0.020, -0.008, 0.007, 0.0, 0.0);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.0011,
      bevelEnabled: true,
      bevelThickness: 0.0003,
      bevelSize: 0.0004,
      bevelSegments: 2,
      curveSegments: 16,
    });

    // Apply aerodynamic pitch & subtle sweep twist along the blade radius
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      const radialT = Math.min(Math.max(y / 0.040, 0), 1);
      const pitchAngle = 0.56 - radialT * 0.18;
      const sweepOffset = Math.sin(radialT * Math.PI) * 0.0035;

      const rx = (x + sweepOffset) * Math.cos(pitchAngle) - z * Math.sin(pitchAngle);
      const rz = (x + sweepOffset) * Math.sin(pitchAngle) + z * Math.cos(pitchAngle);

      pos.setXYZ(i, rx, y, rz);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function createLianLiUniFanSlInfinity(options = {}) {
    const root = new THREE.Group();
    root.name = 'Lian_Li_UNI_FAN_SL_Infinity_120';

    const isWhite = String(options.color || '').toLowerCase() === 'white';

    const frameMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xf1f5f9 : 0x13161d,
      roughness: 0.36,
      metalness: 0.22,
    });

    const trimAluminumMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe2e8f0 : 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.88,
    });

    const rubberPadMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xcbd5e1 : 0x090b0e,
      roughness: 0.85,
      metalness: 0.05,
    });

    const hubMirrorTex = createInfinityMirrorTexture(false);
    const sideMirrorTex = createInfinityMirrorTexture(true);

    const hubInfinityMat = new THREE.MeshStandardMaterial({
      map: hubMirrorTex,
      emissiveMap: hubMirrorTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.35,
      roughness: 0.12,
      metalness: 0.35,
    });

    const sideInfinityMat = new THREE.MeshStandardMaterial({
      map: sideMirrorTex,
      emissiveMap: sideMirrorTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.3,
      roughness: 0.15,
      metalness: 0.3,
      side: THREE.DoubleSide,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xffffff : 0xdbeafe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
      roughness: 0.24,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });

    const ringEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    });

    // =========================================================================
    // 1. OUTER 120MM x 120MM x 25MM UNI-FRAME WITH CIRCULAR AIRFLOW BORE
    // =========================================================================
    const halfSize = 0.060;
    const cornerR = 0.008;
    const boreR = 0.0545;

    const frameShape = new THREE.Shape();
    frameShape.moveTo(-halfSize + cornerR, -halfSize);
    frameShape.lineTo(halfSize - cornerR, -halfSize);
    frameShape.quadraticCurveTo(halfSize, -halfSize, halfSize, -halfSize + cornerR);
    frameShape.lineTo(halfSize, halfSize - cornerR);
    frameShape.quadraticCurveTo(halfSize, halfSize, halfSize - cornerR, halfSize);
    frameShape.lineTo(-halfSize + cornerR, halfSize);
    frameShape.quadraticCurveTo(-halfSize, halfSize, -halfSize, halfSize - cornerR);
    frameShape.lineTo(-halfSize, -halfSize + cornerR);
    frameShape.quadraticCurveTo(-halfSize, -halfSize, -halfSize + cornerR, -halfSize);

    const boreHole = new THREE.Path();
    boreHole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
    frameShape.holes.push(boreHole);

    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.0008,
      bevelSize: 0.0008,
      bevelSegments: 2,
      curveSegments: 40,
    });
    frameGeo.translate(0, 0, -0.0125);

    const outerFrame = new THREE.Mesh(frameGeo, frameMat);
    outerFrame.castShadow = true;
    outerFrame.receiveShadow = true;
    root.add(outerFrame);

    // Front & rear thin ARGB inner accent rings
    [-0.0128, 0.0128].forEach((zPos) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.0552, 0.00085, 10, 48),
        ringEdgeMat
      );
      ring.position.z = zPos;
      root.add(ring);
    });

    // Side Infinity Mirrors + Brushed Aluminum Side Trim Strips (Flush inside 25mm depth)
    [-1, 1].forEach((sideSign) => {
      const sideX = sideSign * 0.0604;

      const infinityPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.016, 0.082),
        sideInfinityMat
      );
      infinityPanel.position.set(sideX, 0, 0);
      infinityPanel.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(infinityPanel);

      // Top & bottom brushed aluminum brackets flanking the side infinity mirror
      [-0.048, 0.048].forEach((yBracket) => {
        const bracket = new THREE.Mesh(
          new THREE.BoxGeometry(0.0014, 0.014, 0.022),
          trimAluminumMat
        );
        bracket.position.set(sideSign * 0.0602, yBracket, 0);
        root.add(bracket);
      });
    });

    // 8x Corner Anti-Vibration Rubber Pads
    const cornerCoords = [
      [-0.0525, -0.0525],
      [0.0525, -0.0525],
      [0.0525, 0.0525],
      [-0.0525, 0.0525],
    ];
    cornerCoords.forEach(([cx, cy]) => {
      [-0.0131, 0.0131].forEach((cz) => {
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0046, 0.0046, 0.0012, 16),
          rubberPadMat
        );
        pad.rotation.x = Math.PI / 2;
        pad.position.set(cx, cy, cz);
        root.add(pad);
      });
    });

    // Rear 4-Arm Stator Struts (Exhaust Side)
    for (let s = 0; s < 4; s++) {
      const strutPivot = new THREE.Group();
      strutPivot.rotation.z = (s * Math.PI) / 2 + Math.PI / 4;
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(0.0024, 0.036, 0.0022),
        frameMat
      );
      strut.position.set(0, 0.035, -0.0108);
      strut.rotation.z = -0.22;
      strutPivot.add(strut);
      root.add(strutPivot);
    }

    // =========================================================================
    // 2. SPINNING ROTOR: INFINITY-MIRROR HUB + 9 SWEPT FAN BLADES
    // =========================================================================
    const rotor = new THREE.Group();
    rotor.name = 'Fan_Rotor';
    root.add(rotor);

    const hubCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0205, 0.0205, 0.0195, 36),
      frameMat
    );
    hubCylinder.rotation.x = Math.PI / 2;
    rotor.add(hubCylinder);

    // Aluminum chamfer ring around the front infinity hub
    const hubBezel = new THREE.Mesh(
      new THREE.TorusGeometry(0.0202, 0.0009, 12, 36),
      trimAluminumMat
    );
    hubBezel.position.z = 0.0099;
    rotor.add(hubBezel);

    // Front Infinity-Mirror Center Cap
    const hubCap = new THREE.Mesh(
      new THREE.CircleGeometry(0.0196, 36),
      hubInfinityMat
    );
    hubCap.position.z = 0.0103;
    rotor.add(hubCap);

    // 9 Aerodynamic Swept Blades
    const sweptBladeGeo = createSweptBladeGeometry();
    const bladeCount = 9;
    for (let b = 0; b < bladeCount; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b / bladeCount) * Math.PI * 2;

      const bladeMesh = new THREE.Mesh(sweptBladeGeo, bladeMat);
      bladeMesh.position.set(0, 0.0165, 0);
      bladePivot.add(bladeMesh);

      rotor.add(bladePivot);
    }

    // =========================================================================
    // 3. SYSTEM RGB SYNC HOOK
    // =========================================================================
    root.setRGB = function (activeColor, mode) {
      if (mode === 'off') {
        hubInfinityMat.emissiveIntensity = 0;
        sideInfinityMat.emissiveIntensity = 0;
        bladeMat.emissiveIntensity = 0;
        ringEdgeMat.emissiveIntensity = 0;
      } else if (mode === 'solid') {
        hubInfinityMat.emissiveMap = null;
        hubInfinityMat.emissive.copy(activeColor);
        hubInfinityMat.emissiveIntensity = 1.3;
        hubInfinityMat.needsUpdate = true;

        sideInfinityMat.emissiveMap = null;
        sideInfinityMat.emissive.copy(activeColor);
        sideInfinityMat.emissiveIntensity = 1.25;
        sideInfinityMat.needsUpdate = true;

        bladeMat.emissive.copy(activeColor);
        bladeMat.emissiveIntensity = 0.9;

        ringEdgeMat.color.copy(activeColor);
        ringEdgeMat.emissive.copy(activeColor);
        ringEdgeMat.emissiveIntensity = 1.3;
      } else {
        hubInfinityMat.emissiveMap = hubMirrorTex;
        hubInfinityMat.emissive.setHex(0xffffff);
        hubInfinityMat.emissiveIntensity = 1.35;
        hubInfinityMat.needsUpdate = true;

        sideInfinityMat.emissiveMap = sideMirrorTex;
        sideInfinityMat.emissive.setHex(0xffffff);
        sideInfinityMat.emissiveIntensity = 1.3;
        sideInfinityMat.needsUpdate = true;

        bladeMat.emissive.copy(activeColor);
        bladeMat.emissiveIntensity = 0.95;

        ringEdgeMat.color.setHex(0xffffff);
        ringEdgeMat.emissive.copy(activeColor);
        ringEdgeMat.emissiveIntensity = 1.3;
      }
    };

    return root;
  }

  global.createLianLiUniFanSlInfinity = createLianLiUniFanSlInfinity;
})(typeof window !== 'undefined' ? window : globalThis);