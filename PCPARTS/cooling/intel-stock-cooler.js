/**
 * Intel Stock CPU Cooler (Radial Aluminum Heatsink + Retention Bracket + White Cam Levers)
 * Path: PCPARTS/cooling/intel-stock-cooler.js
 * Exposes: window.createIntelStockCooler(options)
 */
(function (global) {
  function createIntelStockCooler(options = {}) {
    const isWhite = options.color === 'white';
    const root = new THREE.Group();
    root.name = 'Intel_Stock_Cooler';

    const aluminumMat = new THREE.MeshStandardMaterial({
      color: 0xd8dee6,
      roughness: 0.28,
      metalness: 0.88,
    });
    const copperCoreMat = new THREE.MeshStandardMaterial({
      color: 0xc26d38,
      roughness: 0.32,
      metalness: 0.85,
    });
    const shroudMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe2e8f0 : 0x16191f,
      roughness: 0.48,
      metalness: 0.18,
    });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xcbd5e1 : 0x1c2028,
      roughness: 0.42,
      metalness: 0.22,
    });
    const whiteLeverMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.35,
      metalness: 0.1,
    });
    const connectorMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.4,
      metalness: 0.08,
    });

    // Base Contact Plate & Copper Slug (Y = 0 sits flush on CPU IHS)
    const basePlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.004, 24),
      copperCoreMat
    );
    basePlate.position.y = 0.002;
    root.add(basePlate);

    const centralColumn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.019, 0.032, 24),
      aluminumMat
    );
    centralColumn.position.y = 0.018;
    centralColumn.castShadow = true;
    root.add(centralColumn);

    // 44 Radial Bifurcated Aluminum Heatsink Fins
    const finGroup = new THREE.Group();
    finGroup.position.y = 0.020;
    const finCount = 44;
    for (let i = 0; i < finCount; i++) {
      const angle = (i / finCount) * Math.PI * 2;
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.032, 0.0008),
        aluminumMat
      );
      fin.position.set(Math.cos(angle) * 0.028, 0, Math.sin(angle) * 0.028);
      fin.rotation.y = -angle;
      fin.castShadow = true;
      fin.receiveShadow = true;
      finGroup.add(fin);
    }
    root.add(finGroup);

    // Black Square-ish Plastic Retention Frame & Clip Arms
    const frameRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.020, 32, 1, true),
      shroudMat
    );
    frameRing.material = shroudMat.clone();
    frameRing.material.side = THREE.DoubleSide;
    frameRing.position.y = 0.042;
    root.add(frameRing);

    // Upper & Lower Retention Bracket Bars + 4 Corner Mounting Legs
    [-0.041, 0.041].forEach((zOff) => {
      const sideRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.086, 0.014, 0.008),
        shroudMat
      );
      sideRail.position.set(0, 0.043, zOff);
      sideRail.castShadow = true;
      root.add(sideRail);

      [-0.038, 0.038].forEach((xOff) => {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.010, 0.046, 0.010),
          shroudMat
        );
        leg.position.set(xOff, 0.023, zOff);
        root.add(leg);
      });
    });

    // White Cam-Locking Retention Levers (Top & Bottom Clip Handles)
    [-0.044, 0.044].forEach((zOff, idx) => {
      const leverArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.0045, 0.007),
        whiteLeverMat
      );
      leverArm.position.set(idx === 0 ? 0.014 : -0.014, 0.051, zOff);
      root.add(leverArm);

      const leverTab = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, 0.008, 0.011),
        whiteLeverMat
      );
      leverTab.position.set(idx === 0 ? 0.040 : -0.040, 0.051, zOff);
      root.add(leverTab);
    });

    // 4-Arm Stator Struts holding the Fan Motor
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(0.0032, 0.003, 0.040),
        shroudMat
      );
      strut.position.set(Math.cos(angle) * 0.022, 0.034, Math.sin(angle) * 0.022);
      strut.rotation.y = -angle + Math.PI / 2;
      root.add(strut);
    }

    // Fan Rotor + 7 Curved Blades + Classic Intel Blue/White Hub Sticker
    const rotor = new THREE.Group();
    rotor.name = 'Cooler_Fan_Rotor';
    rotor.position.y = 0.043;
    root.add(rotor);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0185, 0.0185, 0.014, 28),
      bladeMat
    );
    rotor.add(hub);

    // Classic Intel Nidec Hub Sticker Canvas
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 256;
    labelCanvas.height = 256;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    // Top white half with cyan/blue "intel." wordmark
    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 128, 114, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc';
    ctx.fill();

    ctx.fillStyle = '#0071c5';
    ctx.font = 'bold 54px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('intel.', 128, 102);
    ctx.restore();

    // Bottom spec text ("DC12V 0.13A / NIDEC CORP.")
    ctx.fillStyle = '#e5e7eb';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('D34080-001 CE', 128, 152);
    ctx.fillText('F09A-12B9S2', 128, 172);
    ctx.fillText('DC12V 0.13A', 128, 192);
    ctx.fillText('NIDEC CORP.', 128, 212);

    const stickerTex = new THREE.CanvasTexture(labelCanvas);
    const hubSticker = new THREE.Mesh(
      new THREE.CircleGeometry(0.0178, 28),
      new THREE.MeshStandardMaterial({ map: stickerTex, roughness: 0.35, metalness: 0.1 })
    );
    hubSticker.rotation.x = -Math.PI / 2;
    hubSticker.position.y = 0.0072;
    rotor.add(hubSticker);

    // 7 Fan Blades
    const bladeCount = 7;
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, 0.0022, 0.022),
        bladeMat
      );
      blade.position.set(Math.cos(angle) * 0.027, 0.001, Math.sin(angle) * 0.027);
      blade.rotation.y = -angle;
      blade.rotation.z = 0.46;
      rotor.add(blade);
    }

    // Green, Yellow, Black & Blue 4-Pin PWM Wire Bundle + White Header Plug
    const wireColors = [0x16a34a, 0xeab308, 0x111827, 0x2563eb];
    wireColors.forEach((hex, idx) => {
      const zSpread = (idx - 1.5) * 0.0016;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.014, 0.035, 0.010 + zSpread),
        new THREE.Vector3(0.036, 0.032, 0.028 + zSpread),
        new THREE.Vector3(0.052, 0.022, 0.044 + zSpread),
        new THREE.Vector3(0.058, 0.012, 0.056 + zSpread),
      ]);
      const wireMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 20, 0.00075, 6, false),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 })
      );
      root.add(wireMesh);
    });

    const pwmPlug = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.005, 0.011),
      connectorMat
    );
    pwmPlug.position.set(0.059, 0.011, 0.059);
    root.add(pwmPlug);

    root.update = function (dt) {
      rotor.rotation.y -= dt * 16.0;
    };

    return root;
  }

  global.createIntelStockCooler = createIntelStockCooler;
})(window);