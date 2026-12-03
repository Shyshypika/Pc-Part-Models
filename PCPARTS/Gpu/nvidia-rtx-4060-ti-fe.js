/**
 * NVIDIA GeForce RTX 4060 Ti Founders Edition (2-Slot Unibody X-Frame + Flow-Through Fan)
 * Path: PCPARTS/Gpu/nvidia-rtx-4060-ti-fe.js
 * Exposes: window.createNvidiaRtx4060TiFE(options)
 */
(function (global) {
  function createNvidiaRtx4060TiFE(options = {}) {
    const isWhite = options.color === 'white';
    const root = new THREE.Group();
    root.name = 'NVIDIA_RTX_4060_Ti_FE';
    root.userData.fanRotors = [];

    // Matches pny-rtx-5090.js local origin:
    //   +Z = Card Length (0 at rear PCIe I/O bracket -> +0.244m toward front of case)
    //   +X = Card Width outward from motherboard (0 at PCIe gold fingers -> +0.112m toward glass)
    //   +Y = Top/Backplate side | -Y = Fan Shroud side
    root.userData.mountOffset = [0.004, -0.004, 0.002];

    const length = 0.244;
    const height = 0.112;
    const thickness = 0.040;
    const centerZ = 0.056;

    const inner = new THREE.Group();
    // Rotate +90° around Y: (x, y, z) -> (z, y, -x)
    // Then shift z by +length/2 (+0.122) so rear I/O bracket sits at z = 0 and front end at z = +0.244
    inner.rotation.y = Math.PI / 2;
    inner.position.set(0.006, 0.004, length / 2);
    root.add(inner);

    const frameMetalMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe5e7eb : 0xb8b5ad,
      roughness: 0.24,
      metalness: 0.88,
    });
    const darkPlateMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xf1f5f9 : 0x14171c,
      roughness: 0.45,
      metalness: 0.25,
    });
    const finMat = new THREE.MeshStandardMaterial({
      color: 0x22262e,
      roughness: 0.36,
      metalness: 0.82,
    });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x16191f,
      roughness: 0.38,
      metalness: 0.25,
    });
    const hubMetalMat = new THREE.MeshStandardMaterial({
      color: 0x8e959e,
      roughness: 0.26,
      metalness: 0.9,
    });
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x0f1216,
      roughness: 0.65,
      metalness: 0.15,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.28,
      metalness: 0.92,
    });
    const bracketMat = new THREE.MeshStandardMaterial({
      color: 0x1f242c,
      roughness: 0.35,
      metalness: 0.8,
    });

    // 1. Machined Aluminum Perimeter Frame & Iconic "X" Spine
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(length, thickness, 0.0055),
      frameMetalMat
    );
    topRail.position.set(0, 0, height - 0.00275);
    topRail.castShadow = true;
    inner.add(topRail);

    const bottomRail = new THREE.Mesh(
      new THREE.BoxGeometry(length, thickness, 0.0055),
      frameMetalMat
    );
    bottomRail.position.set(0, 0, 0.00275);
    inner.add(bottomRail);

    const frontEndCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.006, thickness, height),
      frameMetalMat
    );
    frontEndCap.position.set(length / 2 - 0.003, 0, centerZ);
    frontEndCap.castShadow = true;
    inner.add(frontEndCap);

    [-thickness / 2 + 0.0012, thickness / 2 - 0.0012].forEach((yFace) => {
      const diag1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.0055, 0.0032, 0.142),
        frameMetalMat
      );
      diag1.position.set(0.006, yFace, centerZ);
      diag1.rotation.y = 0.72;
      inner.add(diag1);

      const diag2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.0055, 0.0032, 0.142),
        frameMetalMat
      );
      diag2.position.set(0.006, yFace, centerZ);
      diag2.rotation.y = -0.72;
      inner.add(diag2);
    });

    // 2. Left Solid Shroud Plate + Crisp "RTX 4060 Ti" Badge Canvas
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 384;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = isWhite ? '#f1f5f9' : '#14171c';
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = isWhite ? 'rgba(15,23,42,0.03)' : 'rgba(255,255,255,0.025)';
    for (let y = 0; y < 384; y += 4) {
      ctx.fillRect(0, y, 512, 1);
    }

    ctx.fillStyle = isWhite ? '#0f172a' : '#f8fafc';
    ctx.font = 'bold 46px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RTX 4060 Ti', 240, 192);

    const badgeTex = new THREE.CanvasTexture(labelCanvas);
    const leftShroudBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.114, thickness - 0.003, height - 0.011),
      [
        darkPlateMat,
        darkPlateMat,
        darkPlateMat,
        new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.42, metalness: 0.2 }),
        darkPlateMat,
        darkPlateMat,
      ]
    );
    leftShroudBlock.position.set(-0.062, 0, centerZ);
    leftShroudBlock.castShadow = true;
    inner.add(leftShroudBlock);

    // 3. Flow-Through Dark Aluminum Heatsink Fin Array (Right Half)
    const finGroup = new THREE.Group();
    finGroup.position.set(0.056, 0, centerZ);
    const finCount = 38;
    const finSpanX = 0.114;
    for (let i = 0; i < finCount; i++) {
      const fx = -finSpanX / 2 + (i / (finCount - 1)) * finSpanX;
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.0009, thickness - 0.005, height - 0.012),
        finMat
      );
      fin.position.x = fx;
      finGroup.add(fin);
    }
    inner.add(finGroup);

    // 4. Right-Side Flow-Through Axial Fan Assembly
    const fanCenterX = 0.064;
    const fanY = -thickness / 2 + 0.0025;

    const fanRingGeo = new THREE.RingGeometry(0.043, 0.049, 40);
    const fanRingMat = frameMetalMat.clone();
    fanRingMat.side = THREE.DoubleSide;
    const fanRing = new THREE.Mesh(fanRingGeo, fanRingMat);
    fanRing.rotation.x = Math.PI / 2;
    fanRing.position.set(fanCenterX, fanY - 0.0006, centerZ);
    inner.add(fanRing);

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.4;
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(0.0028, 0.002, 0.043),
        darkPlateMat
      );
      strut.position.set(
        fanCenterX + Math.cos(ang) * 0.022,
        fanY + 0.004,
        centerZ + Math.sin(ang) * 0.022
      );
      strut.rotation.y = -ang + Math.PI / 2;
      inner.add(strut);
    }

    const rotor = new THREE.Group();
    rotor.name = 'RTX4060Ti_Fan_Rotor';
    rotor.position.set(fanCenterX, fanY + 0.0015, centerZ);
    inner.add(rotor);
    root.userData.fanRotors.push(rotor);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0155, 0.0155, 0.007, 28),
      hubMetalMat
    );
    rotor.add(hub);

    const bladeCount = 9;
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.0018, 0.025),
        bladeMat
      );
      blade.position.set(Math.cos(angle) * 0.028, 0, Math.sin(angle) * 0.028);
      blade.rotation.y = -angle + 0.25;
      blade.rotation.x = 0.44;
      rotor.add(blade);
    }

    // 5. Top Edge "GEFORCE RTX" Text + 16-Pin 12VHPWR Connector
    const topLogoCanvas = document.createElement('canvas');
    topLogoCanvas.width = 512;
    topLogoCanvas.height = 64;
    const tCtx = topLogoCanvas.getContext('2d');
    tCtx.fillStyle = isWhite ? '#e5e7eb' : '#b8b5ad';
    tCtx.fillRect(0, 0, 512, 64);
    tCtx.fillStyle = '#18181b';
    tCtx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillText('GEFORCE RTX', 190, 32);

    const topLogoStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.014),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(topLogoCanvas) })
    );
    topLogoStrip.position.set(-0.045, 0, height + 0.0003);
    inner.add(topLogoStrip);

    const powerSocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.021, 0.010, 0.008),
      pcbMat
    );
    powerSocket.position.set(0.016, 0.004, height - 0.002);
    inner.add(powerSocket);

    // 6. PCIe x16 Gold-Finger Edge Connector & Dual-Slot Rear I/O Bracket
    const pcieTab = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.0016, 0.012),
      pcbMat
    );
    pcieTab.position.set(-0.045, 0.004, -0.005);
    inner.add(pcieTab);

    const pcieGold = new THREE.Mesh(
      new THREE.BoxGeometry(0.084, 0.0019, 0.0035),
      goldMat
    );
    pcieGold.position.set(-0.045, 0.004, -0.0095);
    inner.add(pcieGold);

    const ioBracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.002, thickness + 0.002, height + 0.018),
      bracketMat
    );
    ioBracket.position.set(-length / 2 - 0.001, 0, centerZ - 0.004);
    inner.add(ioBracket);

    for (let p = 0; p < 4; p++) {
      const port = new THREE.Mesh(
        new THREE.BoxGeometry(0.005, 0.0055, 0.014),
        hubMetalMat
      );
      port.position.set(-length / 2 - 0.002, -0.006, 0.022 + p * 0.022);
      inner.add(port);
    }

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.4,
    });
    const subtleLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.0015, 0.0015),
      ledMat
    );
    subtleLed.position.set(-0.045, -thickness / 2 + 0.002, height - 0.0055);
    inner.add(subtleLed);

    root.setRGB = function (colorObj, mode) {
      if (mode === 'off') {
        ledMat.emissiveIntensity = 0;
      } else {
        ledMat.color.copy(colorObj);
        ledMat.emissive.copy(colorObj);
        ledMat.emissiveIntensity = 0.85;
      }
    };

    return root;
  }

  global.createNvidiaRtx4060TiFE = createNvidiaRtx4060TiFE;
})(window);