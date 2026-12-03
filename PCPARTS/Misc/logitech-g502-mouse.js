/**
 * Logitech G502 HERO Gaming Mouse (Solid Watertight Beveled 3D Assembly)
 * Path: PCPARTS/Misc/logitech-g502-mouse.js
 * Exposes: window.createLogitechG502Mouse(options)
 * 1 unit = 1 meter. Grounded at y = 0, rotated 180 deg to face -Z (desk front).
 */
(function (global) {
  function createGLogoTexture(isWhite) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#e2e8f0' : '#14171d';
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-0.14);

    // Outer G ring
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 30;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.arc(0, 0, 72, -0.34, Math.PI * 1.66, false);
    ctx.stroke();

    // Inner crossbar & vertical stem of Logitech G
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -15, 72, 30);
    ctx.fillRect(46, -15, 30, 72);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createScrollWheelTexture() {
    const w = 256;
    const h = 128;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#181b20';
    ctx.fillRect(0, 0, w, h);

    // Metallic dual outer rims
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, w, 18);
    ctx.fillRect(0, h - 18, w, 18);

    // Deep notched gear teeth
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, 20, 7, h - 40);
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(x + 7, 20, 5, h - 40);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  function createButtonLabelTexture(text, isCircleIcon, isWhite) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#cbd5e1' : '#181c24';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = isWhite ? '#334155' : '#94a3b8';
    ctx.fillStyle = isWhite ? '#334155' : '#94a3b8';
    ctx.lineWidth = 6;

    if (isCircleIcon) {
      ctx.beginPath();
      ctx.arc(64, 64, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(60, 32, 8, 12);
      ctx.fillRect(60, 84, 8, 12);
    } else {
      ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 64, 66);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function extrudeXZ(shape, depth, bevelThickness, bevelSize, bevelSegments = 4) {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness,
      bevelSize,
      bevelSegments,
      curveSegments: 24,
    });
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  function createLogitechG502Mouse(options = {}) {
    const isWhite = options.color === 'white';
    const mouseGroup = new THREE.Group();
    mouseGroup.name = 'Logitech_G502_Mouse';

    // Rotate 180 degrees around Y so the mouse nose faces the front of the desk
    const inner = new THREE.Group();
    inner.rotation.y = Math.PI;
    mouseGroup.add(inner);

    // --- Materials ---
    const matteShellMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xf1f5f9 : 0x14171d,
      roughness: 0.48,
      metalness: 0.08,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe2e8f0 : 0x181c23,
      roughness: 0.44,
      metalness: 0.10,
    });

    const glossBlackMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0x94a3b8 : 0x060709,
      roughness: 0.10,
      metalness: 0.45,
    });

    const rubberGripMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0x94a3b8 : 0x0d0f13,
      roughness: 0.88,
      metalness: 0.03,
    });

    const wheelMat = new THREE.MeshStandardMaterial({
      map: createScrollWheelTexture(),
      roughness: 0.30,
      metalness: 0.72,
    });

    const rgbMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    const gLogoTex = createGLogoTexture(isWhite);
    const gLogoMat = new THREE.MeshStandardMaterial({
      map: gLogoTex,
      emissive: new THREE.Color(0x38bdf8),
      emissiveMap: gLogoTex,
      emissiveIntensity: 1.9,
      roughness: 0.35,
    });

    // =========================================================================
    // 1. ASYMMETRIC LOWER CHASSIS & FLARED THUMB REST WING
    // =========================================================================
    const chassisShape = new THREE.Shape();
    chassisShape.moveTo(0.000, -0.060);
    chassisShape.lineTo(0.025, -0.052);
    chassisShape.quadraticCurveTo(0.034, -0.020, 0.033, 0.018);
    chassisShape.quadraticCurveTo(0.030, 0.050, 0.005, 0.064);
    chassisShape.lineTo(-0.005, 0.064);
    chassisShape.quadraticCurveTo(-0.026, 0.052, -0.038, 0.026);
    chassisShape.quadraticCurveTo(-0.046, 0.006, -0.035, -0.012);
    chassisShape.lineTo(-0.031, -0.048);
    chassisShape.lineTo(-0.006, -0.058);
    chassisShape.closePath();

    const baseChassis = new THREE.Mesh(
      extrudeXZ(chassisShape, 0.007, 0.0025, 0.002, 3),
      rubberGripMat
    );
    baseChassis.position.y = 0.0025;
    baseChassis.castShadow = true;
    baseChassis.receiveShadow = true;
    inner.add(baseChassis);

    // Mid-section core body (tucked cleanly inside the palm tail so nothing pokes out the back)
    const coreShape = new THREE.Shape();
    coreShape.moveTo(-0.023, -0.052);
    coreShape.lineTo(0.023, -0.052);
    coreShape.quadraticCurveTo(0.030, -0.015, 0.029, 0.018);
    coreShape.quadraticCurveTo(0.024, 0.043, 0.004, 0.053);
    coreShape.lineTo(-0.004, 0.053);
    coreShape.quadraticCurveTo(-0.023, 0.043, -0.027, 0.016);
    coreShape.lineTo(-0.026, -0.044);
    coreShape.closePath();

    const midCore = new THREE.Mesh(
      extrudeXZ(coreShape, 0.013, 0.0025, 0.0018, 4),
      glossBlackMat
    );
    midCore.position.y = 0.008;
    midCore.castShadow = true;
    inner.add(midCore);

    // =========================================================================
    // 2. SCULPTED REAR PALM COVER (SLOPED ERGONOMIC ARCH + TAIL CLEFT)
    // =========================================================================
    const palmShape = new THREE.Shape();
    palmShape.moveTo(-0.027, -0.004);
    palmShape.lineTo(0.029, -0.010);
    palmShape.quadraticCurveTo(0.032, 0.024, 0.024, 0.046);
    palmShape.quadraticCurveTo(0.014, 0.059, 0.004, 0.062);
    palmShape.lineTo(0.002, 0.046);
    palmShape.lineTo(-0.002, 0.046);
    palmShape.lineTo(-0.004, 0.062);
    palmShape.quadraticCurveTo(-0.016, 0.058, -0.025, 0.042);
    palmShape.quadraticCurveTo(-0.029, 0.022, -0.027, -0.004);
    palmShape.closePath();

    const palmGeo = extrudeXZ(palmShape, 0.011, 0.0045, 0.0025, 5);
    const posAttr = palmGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      if (vy > 0.002) {
        const zNorm = Math.max(0, Math.min(1, (-vz + 0.008) / 0.070));
        const xNorm = Math.min(1, Math.abs(vx) / 0.031);
        const archDrop = Math.pow(zNorm, 1.45) * 0.017 + Math.pow(xNorm, 2.0) * 0.0045;
        posAttr.setY(i, Math.max(0.002, vy - archDrop));
      }
    }
    palmGeo.computeVertexNormals();

    const palmCover = new THREE.Mesh(palmGeo, matteShellMat);
    palmCover.position.y = 0.021;
    palmCover.castShadow = true;
    inner.add(palmCover);

    // =========================================================================
    // 3. GLOSSY CENTER SPINE, SCROLL WHEEL BAY, MODE BUTTON & G9 BUTTON
    // =========================================================================
    const spineBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.012, 0.054),
      glossBlackMat
    );
    spineBar.position.set(0, 0.025, 0.030);
    spineBar.rotation.x = 0.20;
    inner.add(spineBar);

    const wheelFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, 0.004, 0.023),
      glossBlackMat
    );
    wheelFrame.position.set(0, 0.0265, 0.041);
    wheelFrame.rotation.x = 0.22;
    inner.add(wheelFrame);

    const scrollWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0082, 0.0082, 0.0076, 36),
      wheelMat
    );
    scrollWheel.rotation.z = Math.PI / 2;
    scrollWheel.position.set(0, 0.0272, 0.041);
    scrollWheel.castShadow = true;
    inner.add(scrollWheel);

    const modeBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0086, 0.0034, 0.0088),
      new THREE.MeshStandardMaterial({
        map: createButtonLabelTexture('', true, isWhite),
        roughness: 0.38,
        metalness: 0.25,
      })
    );
    modeBtn.position.set(0, 0.0315, 0.022);
    modeBtn.rotation.x = 0.18;
    inner.add(modeBtn);

    const g9Btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0080, 0.0032, 0.0082),
      new THREE.MeshStandardMaterial({
        map: createButtonLabelTexture('G9', false, isWhite),
        roughness: 0.30,
        metalness: 0.35,
      })
    );
    g9Btn.position.set(0, 0.0334, 0.011);
    g9Btn.rotation.x = 0.15;
    inner.add(g9Btn);

    // =========================================================================
    // 4. SIGNATURE STAGGERED LEFT & RIGHT CLICK PADDLES
    // =========================================================================
    const leftPaddleShape = new THREE.Shape();
    leftPaddleShape.moveTo(-0.023, -0.002);
    leftPaddleShape.lineTo(-0.0078, -0.007);
    leftPaddleShape.lineTo(-0.0082, -0.062);
    leftPaddleShape.lineTo(-0.0245, -0.052);
    leftPaddleShape.closePath();

    const leftClick = new THREE.Mesh(
      extrudeXZ(leftPaddleShape, 0.0036, 0.0012, 0.0010, 3),
      bladeMat
    );
    leftClick.position.set(0, 0.032, 0.002);
    leftClick.rotation.set(0.21, 0, 0.12);
    leftClick.castShadow = true;
    inner.add(leftClick);

    const rightPaddleShape = new THREE.Shape();
    rightPaddleShape.moveTo(0.0078, -0.012);
    rightPaddleShape.lineTo(0.0285, -0.009);
    rightPaddleShape.lineTo(0.0255, -0.054);
    rightPaddleShape.lineTo(0.0084, -0.066);
    rightPaddleShape.closePath();

    const rightClick = new THREE.Mesh(
      extrudeXZ(rightPaddleShape, 0.0036, 0.0012, 0.0010, 3),
      bladeMat
    );
    rightClick.position.set(0, 0.032, 0.002);
    rightClick.rotation.set(0.21, 0, -0.12);
    rightClick.castShadow = true;
    inner.add(rightClick);

    // =========================================================================
    // 5. G8 / G7 INDEX BUTTONS, 3 SLANTED DPI BARS & SIDE THUMB CLUSTER
    // =========================================================================
    const g8Btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0056, 0.0038, 0.0165),
      new THREE.MeshStandardMaterial({
        map: createButtonLabelTexture('G8', false, isWhite),
        roughness: 0.42,
        metalness: 0.22,
      })
    );
    g8Btn.position.set(-0.0265, 0.0235, 0.044);
    g8Btn.rotation.set(0.22, 0.08, 0.36);
    inner.add(g8Btn);

    const g7Btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.0060, 0.0038, 0.015),
      new THREE.MeshStandardMaterial({
        map: createButtonLabelTexture('G7', false, isWhite),
        roughness: 0.42,
        metalness: 0.22,
      })
    );
    g7Btn.position.set(-0.0282, 0.0272, 0.027);
    g7Btn.rotation.set(0.18, 0.05, 0.36);
    inner.add(g7Btn);

    [0.014, 0.008, 0.002].forEach((dz) => {
      const dpiStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.0056, 0.0014, 0.0016),
        rgbMat
      );
      dpiStripe.position.set(-0.0305, 0.0245, dz);
      dpiStripe.rotation.set(0.10, 0.44, 0.48);
      inner.add(dpiStripe);
    });

    const sideBack = new THREE.Mesh(new THREE.BoxGeometry(0.0032, 0.0040, 0.014), glossBlackMat);
    sideBack.position.set(-0.0335, 0.0165, -0.007);
    sideBack.rotation.z = 0.24;
    inner.add(sideBack);

    const sideFwd = new THREE.Mesh(new THREE.BoxGeometry(0.0032, 0.0040, 0.014), glossBlackMat);
    sideFwd.position.set(-0.0332, 0.0180, 0.009);
    sideFwd.rotation.z = 0.24;
    inner.add(sideFwd);

    const sniperBtn = new THREE.Mesh(new THREE.BoxGeometry(0.0036, 0.0048, 0.011), bladeMat);
    sniperBtn.position.set(-0.0348, 0.0125, 0.024);
    sniperBtn.rotation.z = 0.20;
    inner.add(sniperBtn);

    // =========================================================================
    // 6. ILLUMINATED LOGITECH "G" LOGO ON PALM ARCH
    // =========================================================================
    const gLogoPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(0.0145, 0.0145),
      gLogoMat
    );
    gLogoPatch.rotation.set(-Math.PI / 2 - 0.16, -0.10, 0.06);
    gLogoPatch.position.set(-0.0085, 0.0368, -0.015);
    inner.add(gLogoPatch);

    // Front nose USB port anchor (rotated 180 deg -> -Z = -0.061)
    const noseAnchor = new THREE.Object3D();
    noseAnchor.name = 'Anchor_Mouse_Nose';
    noseAnchor.position.set(0, 0.009, 0.061);
    inner.add(noseAnchor);

    mouseGroup.setRGB = function (color, mode) {
      if (mode === 'off') {
        rgbMat.emissiveIntensity = 0;
        rgbMat.color.setHex(0x1e293b);
        gLogoMat.emissiveIntensity = 0;
      } else {
        rgbMat.color.copy(color);
        rgbMat.emissive.copy(color);
        rgbMat.emissiveIntensity = 2.0;
        gLogoMat.emissive.copy(color);
        gLogoMat.emissiveIntensity = 1.9;
      }
    };

    return mouseGroup;
  }

  global.createLogitechG502Mouse = createLogitechG502Mouse;
})(typeof window !== 'undefined' ? window : this);