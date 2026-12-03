/**
 * main.js — All-in-One jsDelivr & Local Loader for Pc-Part-Models (Three.js r147)
 * Usage via jsDelivr:
 *   <script src="https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@main/main.js"></script>
 */
(function (global) {
  'use strict';

  const currentScript =
    document.currentScript ||
    Array.from(document.getElementsByTagName('script')).find((s) =>
      (s.src || '').includes('main.js')
    );

  const BASE_URL = currentScript && currentScript.src
    ? currentScript.src.substring(0, currentScript.src.lastIndexOf('/') + 1)
    : './';

  const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0';

  const PART_FILES = [
    // Mobo/
    'PCPARTS/Mobo/am5-motherboard.js',
    'PCPARTS/Mobo/intel-motherboard.js',

    // case/
    'PCPARTS/case/nzxt-h9-flow.js',
    'PCPARTS/case/fractal-north.js',

    // cooling/
    'PCPARTS/cooling/amd-wraith-stealth.js',
    'PCPARTS/cooling/intel-stock-cooler.js',
    'PCPARTS/cooling/corsair-rs120-argb.js',

    // cpu/
    'PCPARTS/cpu/amd-ryzen-8000.js',
    'PCPARTS/cpu/intel-core-i9.js',

    // Gpu/
    'PCPARTS/Gpu/pny-rtx-5090.js',
    'PCPARTS/Gpu/nvidia-rtx-4060-ti-fe.js',

    // powersupply/
    'PCPARTS/powersupply/msi-mpg-a1000gs.js',
    'PCPARTS/powersupply/thermaltake-smart-500w.js',

    // RAM-Memory/
    'PCPARTS/RAM-Memory/trident-z5-royal-ddr5.js',
    'PCPARTS/RAM-Memory/corsair-vengeance-ddr5.js',
    'PCPARTS/RAM-Memory/kingston-nv3-ssd.js',
    'PCPARTS/RAM-Memory/wd-blue-hdd.js',

    // Misc/
    'PCPARTS/Misc/gaming-desk.js',
    'PCPARTS/Misc/rog-oled-monitor.js',
    'PCPARTS/Misc/corsair-k65-keyboard.js',
    'PCPARTS/Misc/logitech-g502-mouse.js',
    'PCPARTS/Misc/rear-io-shield.js',
    'PCPARTS/Misc/apc-bn1350m2-ups.js',
  ];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = Array.from(document.getElementsByTagName('script')).find(
        (s) => s.src === src
      );
      if (existing && existing.dataset.loaded === 'true') {
        resolve(src);
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = () => {
        script.dataset.loaded = 'true';
        resolve(src);
      };
      script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
      document.head.appendChild(script);
    });
  }

  async function ensureThreeJS() {
    if (typeof global.THREE === 'undefined') {
      await loadScript(`${THREE_CDN}/build/three.min.js`);
    }
    const addons = [];
    if (typeof global.THREE.OrbitControls === 'undefined') {
      addons.push(loadScript(`${THREE_CDN}/examples/js/controls/OrbitControls.js`));
    }
    if (typeof global.THREE.RoomEnvironment === 'undefined') {
      addons.push(loadScript(`${THREE_CDN}/examples/js/environments/RoomEnvironment.js`));
    }
    if (addons.length) await Promise.all(addons);
  }

  function detectMotherboardRamSlots(moboObj) {
    if (moboObj && moboObj.userData && moboObj.userData.ramSlots) {
      return moboObj.userData.ramSlots;
    }

    const ramAnchor = moboObj ? moboObj.getObjectByName('Anchor_RAM_Slots') : null;
    if (moboObj && ramAnchor) {
      const anchorZ = ramAnchor.position.z;
      const dimmZPositions = [];
      moboObj.traverse((child) => {
        if (child.isMesh && child.geometry && child.geometry.type === 'BoxGeometry') {
          const p = child.geometry.parameters;
          if (p && p.height > 0.115 && p.height < 0.145 && p.depth < 0.008) {
            dimmZPositions.push(child.position.z - anchorZ);
          }
        }
      });

      dimmZPositions.sort((a, b) => a - b);
      if (dimmZPositions.length >= 4) {
        return {
          count: 4,
          offsetsZ: dimmZPositions.slice(0, 4),
          recommended2StickIndices: [1, 3],
        };
      } else if (dimmZPositions.length >= 2) {
        return {
          count: 2,
          offsetsZ: dimmZPositions.slice(0, 2),
          recommended2StickIndices: [0, 1],
        };
      }
    }

    return {
      count: 2,
      offsetsZ: [-0.0065, 0.0065],
      recommended2StickIndices: [0, 1],
    };
  }

  function seatGpuInSlot(gpuObj, pcieAnchor, motherboardObj, isIntelBoard) {
    if (pcieAnchor === motherboardObj) {
      gpuObj.position.set(0.008, -0.025, -0.12);
      return;
    }

    const yDrop = isIntelBoard ? -0.022 : 0;

    if (gpuObj.userData && gpuObj.userData.mountOffset) {
      if (gpuObj.userData.mountRotation) {
        gpuObj.rotation.set(...gpuObj.userData.mountRotation);
      }
      const [ox, oy, oz] = gpuObj.userData.mountOffset;
      gpuObj.position.set(ox, oy + yDrop, oz);
      return;
    }

    gpuObj.position.set(0.004, -0.004 + yDrop, 0.002);
  }

  function createRearChamberRibbon(
    waypoints, cols, rows, wireRadius, wirePitch,
    cableMat, combMat, connectorMat, startDir, endDir, combPositions
  ) {
    const bundleGroup = new THREE.Group();
    const vecPts = waypoints.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(vecPts, false, 'catmullrom', 0.3);
    const samples = 40;
    const frames = curve.computeFrenetFrames(samples, false);
    const basePts = curve.getPoints(samples);

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const offsetN = (c - (cols - 1) / 2) * wirePitch;
        const offsetB = (r - (rows - 1) / 2) * wirePitch;
        const wirePts = [];
        for (let i = 0; i <= samples; i++) {
          const p = basePts[i].clone();
          p.addScaledVector(frames.normals[i], offsetN);
          p.addScaledVector(frames.binormals[i], offsetB);
          wirePts.push(p);
        }
        const wireMesh = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), samples, wireRadius, 6, false),
          cableMat
        );
        wireMesh.castShadow = true;
        bundleGroup.add(wireMesh);
      }
    }

    const ribbonW = cols * wirePitch + wireRadius * 1.4;
    const ribbonD = rows * wirePitch + wireRadius * 1.4;

    combPositions.forEach((u) => {
      const idx = Math.round(u * samples);
      const comb = new THREE.Mesh(
        new THREE.BoxGeometry(ribbonW + 0.0012, 0.0028, ribbonD + 0.0012),
        combMat
      );
      const basis = new THREE.Matrix4().makeBasis(
        frames.normals[idx],
        frames.tangents[idx],
        frames.binormals[idx]
      );
      comb.quaternion.setFromRotationMatrix(basis);
      comb.position.copy(basePts[idx]);
      bundleGroup.add(comb);
    });

    const makePlug = (pt, dirVec, plugLen) => {
      const plug = new THREE.Mesh(
        new THREE.BoxGeometry(ribbonW + 0.0016, plugLen, ribbonD + 0.0016),
        connectorMat
      );
      const dir = dirVec.clone().normalize();
      plug.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      plug.position.copy(pt).addScaledVector(dir, -plugLen * 0.45);
      return plug;
    };

    bundleGroup.add(makePlug(vecPts[0], startDir, 0.012));
    bundleGroup.add(makePlug(vecPts[vecPts.length - 1], endDir, 0.013));
    return bundleGroup;
  }

  function buildRearCables(themeColor, pcCase, psuObj, moboObj, gpuObj) {
    const isWhite = themeColor === 'white';
    const isSingleChamber = pcCase.userData && pcCase.userData.caseStyle === 'single-chamber';
    const cableMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xe2e8f0 : 0x16191e,
      roughness: 0.78,
      metalness: 0.05,
    });
    const gpuWireMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0xcbd5e1 : 0x1e232b,
      roughness: 0.75,
      metalness: 0.08,
    });
    const combMat = new THREE.MeshStandardMaterial({
      color: isWhite ? 0x1e293b : 0x334155,
      roughness: 0.4,
      metalness: 0.5,
    });
    const connectorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d10,
      roughness: 0.45,
      metalness: 0.2,
    });

    pcCase.updateMatrixWorld(true);
    const toCase = (obj, lx, ly, lz) =>
      pcCase.worldToLocal(obj.localToWorld(new THREE.Vector3(lx, ly, lz)));

    const channelX = isSingleChamber ? -0.092 : -0.078;

    const psuAtx = toCase(psuObj, 0.018, -0.044, 0.077);
    const moboAtx = toCase(moboObj, -0.005, 0.015, 0.085);
    const atx24 = createRearChamberRibbon(
      [
        [psuAtx.x, psuAtx.y, psuAtx.z],
        [channelX, 0.085, -0.035],
        [channelX, moboAtx.y - 0.025, 0.015],
        [moboAtx.x - 0.024, moboAtx.y, moboAtx.z],
        [moboAtx.x, moboAtx.y, moboAtx.z],
      ],
      2, 7, 0.0011, 0.0023, cableMat, combMat, connectorMat,
      new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), [0.45, 0.72]
    );

    const psuCpu = toCase(psuObj, -0.003, 0.018, 0.077);
    const moboCpu = toCase(moboObj, -0.005, 0.105, -0.078);
    const cpu8 = createRearChamberRibbon(
      [
        [psuCpu.x, psuCpu.y, psuCpu.z],
        [channelX - 0.004, 0.245, -0.105],
        [channelX + 0.008, moboCpu.y - 0.01, moboCpu.z - 0.01],
        [moboCpu.x - 0.022, moboCpu.y, moboCpu.z],
        [moboCpu.x, moboCpu.y, moboCpu.z],
      ],
      2, 4, 0.00105, 0.0022, cableMat, combMat, connectorMat,
      new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), [0.48, 0.76]
    );

    const psuGpu = toCase(psuObj, -0.024, 0.018, 0.077);
    const gpuEdge = toCase(gpuObj, 0.012, 0.004, 0.045);
    const gpu12v = createRearChamberRibbon(
      [
        [psuGpu.x, psuGpu.y, psuGpu.z],
        [channelX + 0.004, 0.145, -0.038],
        [gpuEdge.x - 0.035, gpuEdge.y, gpuEdge.z - 0.008],
        [gpuEdge.x, gpuEdge.y, gpuEdge.z],
      ],
      2, 6, 0.001, 0.0021, gpuWireMat, combMat, connectorMat,
      new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), [0.42, 0.74]
    );

    const group = new THREE.Group();
    group.name = 'PSU_Modular_Cables';
    group.add(atx24, cpu8, gpu12v);
    return group;
  }

  function createDeskClampedTube(waypoints, samples, radius, material, minY) {
    const rawCurve = new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.35);
    const sampledPts = rawCurve.getPoints(samples).map((p) => {
      if (p.y < minY) p.y = minY;
      return p;
    });
    const safeCurve = new THREE.CatmullRomCurve3(sampledPts);
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(safeCurve, samples, radius, 10, false),
      material
    );
    mesh.castShadow = true;
    return mesh;
  }

  function buildExternalIOCables(pcCaseObj, rearIOObj, monitorObj, mouseObj, hddObj, upsObj) {
    const rootGroup = new THREE.Group();
    rootGroup.name = 'External_IO_Cables';

    pcCaseObj.updateMatrixWorld(true);
    rearIOObj.updateMatrixWorld(true);

    const deskY = pcCaseObj.position.y;
    const caseBox = new THREE.Box3().setFromObject(pcCaseObj);
    const ioBox = new THREE.Box3().setFromObject(rearIOObj);
    const ioCenter = ioBox.getCenter(new THREE.Vector3());
    const ioHeight = ioBox.max.y - ioBox.min.y;
    const rearPlaneZ = ioBox.min.z;

    const hdmiRowY = ioBox.max.y - 0.0170;
    const usb3RowY = ioBox.min.y + ioHeight * 0.435 + 0.0088;
    const usb2RowY = ioBox.min.y + ioHeight * 0.255 + 0.0088;

    const leftColX = ioCenter.x - 0.0095;
    const rightColX = ioCenter.x + 0.0105;

    const wireMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.62, metalness: 0.15 });
    const braidedMouseMat = new THREE.MeshStandardMaterial({ color: 0x1f242e, roughness: 0.72, metalness: 0.1 });
    const plugMat = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.42, metalness: 0.35 });
    const blueUsbMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.2 });

    const addPcPlug = (pos, isHdmi) => {
      const plug = new THREE.Mesh(
        new THREE.BoxGeometry(isHdmi ? 0.011 : 0.0095, isHdmi ? 0.0048 : 0.0045, 0.018),
        plugMat
      );
      plug.position.set(pos.x, pos.y, pos.z - 0.007);
      rootGroup.add(plug);

      if (!isHdmi) {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.0028, 0.005), blueUsbMat);
        tip.position.set(pos.x, pos.y, pos.z + 0.002);
        rootGroup.add(tip);
      }
    };

    // 1. Monitor HDMI Cable
    if (monitorObj) {
      monitorObj.updateMatrixWorld(true);
      const monBox = new THREE.Box3().setFromObject(monitorObj);
      const monCenter = monBox.getCenter(new THREE.Vector3());
      const srcPos = new THREE.Vector3(leftColX, hdmiRowY, rearPlaneZ);
      const dstPos = new THREE.Vector3(monCenter.x - 0.015, deskY + 0.245, monCenter.z - 0.012);
      const rearTrackZ = Math.min(caseBox.min.z - 0.036, dstPos.z - 0.055);
      const rad = 0.0028;

      addPcPlug(srcPos, true);
      rootGroup.add(
        createDeskClampedTube(
          [
            new THREE.Vector3(srcPos.x, srcPos.y, srcPos.z - 0.018),
            new THREE.Vector3(srcPos.x - 0.015, srcPos.y - 0.035, rearTrackZ),
            new THREE.Vector3(srcPos.x - 0.045, deskY + 0.006, rearTrackZ - 0.006),
            new THREE.Vector3((srcPos.x + dstPos.x) * 0.5, deskY + 0.005, rearTrackZ - 0.010),
            new THREE.Vector3(dstPos.x, deskY + 0.008, dstPos.z - 0.052),
            new THREE.Vector3(dstPos.x, dstPos.y - 0.018, dstPos.z - 0.028),
            new THREE.Vector3(dstPos.x, dstPos.y, dstPos.z - 0.014),
          ],
          68, rad, wireMat, deskY + rad + 0.0015
        )
      );
      const monPlug = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.006, 0.020), plugMat);
      monPlug.position.set(dstPos.x, dstPos.y, dstPos.z - 0.008);
      rootGroup.add(monPlug);
    }

    // 2. Mouse USB 3.2 Cable
    if (mouseObj) {
      mouseObj.updateMatrixWorld(true);
      const mouseBox = new THREE.Box3().setFromObject(mouseObj);
      const mouseCenter = mouseBox.getCenter(new THREE.Vector3());
      const srcPos = new THREE.Vector3(leftColX, usb3RowY - 0.0003, rearPlaneZ);
      const dstPos = new THREE.Vector3(mouseCenter.x, deskY + 0.009, mouseBox.max.z - 0.012);
      const outsideLeftX = caseBox.min.x - 0.020;
      const rad = 0.0017;

      addPcPlug(srcPos, false);
      rootGroup.add(
        createDeskClampedTube(
          [
            new THREE.Vector3(srcPos.x, srcPos.y, srcPos.z - 0.016),
            new THREE.Vector3(srcPos.x - 0.014, srcPos.y - 0.025, caseBox.min.z - 0.032),
            new THREE.Vector3(outsideLeftX, deskY + 0.004, caseBox.min.z - 0.024),
            new THREE.Vector3(outsideLeftX, deskY + 0.004, (caseBox.min.z + dstPos.z) * 0.5),
            new THREE.Vector3(outsideLeftX, deskY + 0.004, dstPos.z + 0.036),
            new THREE.Vector3(dstPos.x, deskY + 0.005, dstPos.z + 0.024),
            new THREE.Vector3(dstPos.x, dstPos.y, dstPos.z + 0.006),
          ],
          80, rad, braidedMouseMat, deskY + rad + 0.0015
        )
      );
      const mouseBoot = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.014), plugMat);
      mouseBoot.position.set(dstPos.x, dstPos.y, dstPos.z + 0.004);
      rootGroup.add(mouseBoot);
    }

    // 3. External HDD USB Cable
    if (hddObj) {
      hddObj.updateMatrixWorld(true);
      const srcPos = new THREE.Vector3(rightColX, usb3RowY + 0.0002, rearPlaneZ);
      const dstPos = hddObj.localToWorld(new THREE.Vector3(-0.008, 0.006, 0.0735));
      const rad = 0.0023;

      addPcPlug(srcPos, false);
      rootGroup.add(
        createDeskClampedTube(
          [
            new THREE.Vector3(srcPos.x, srcPos.y, srcPos.z - 0.016),
            new THREE.Vector3(srcPos.x + 0.015, srcPos.y - 0.025, caseBox.min.z - 0.032),
            new THREE.Vector3((srcPos.x + dstPos.x) * 0.5, deskY + 0.008, caseBox.min.z - 0.044),
            new THREE.Vector3(dstPos.x, deskY + 0.005, dstPos.z - 0.032),
            new THREE.Vector3(dstPos.x, dstPos.y, dstPos.z - 0.010),
          ],
          52, rad, wireMat, deskY + rad + 0.0015
        )
      );
      const sataBridgePlug = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.0085, 0.015), plugMat);
      sataBridgePlug.position.set(dstPos.x, dstPos.y, dstPos.z - 0.005);
      rootGroup.add(sataBridgePlug);
    }

    // 4. APC UPS Front USB-C Cable (routed wide on outer right so it clears the HDD)
    if (upsObj) {
      upsObj.updateMatrixWorld(true);
      const srcPos = new THREE.Vector3(leftColX, usb2RowY, rearPlaneZ);
      const dstPos = upsObj.localToWorld(new THREE.Vector3(0, 0.1105, 0.1869));
      const rad = 0.0022;
      const outerRightX = dstPos.x + 0.068;
      const rearClearZ = Math.min(caseBox.min.z - 0.048, dstPos.z - 0.415);

      addPcPlug(srcPos, false);
      rootGroup.add(
        createDeskClampedTube(
          [
            new THREE.Vector3(srcPos.x, srcPos.y, srcPos.z - 0.016),
            new THREE.Vector3(srcPos.x + 0.030, srcPos.y - 0.042, rearClearZ),
            new THREE.Vector3(outerRightX, deskY + 0.006, rearClearZ - 0.008),
            new THREE.Vector3(outerRightX, deskY + 0.006, (rearClearZ + dstPos.z) * 0.5),
            new THREE.Vector3(outerRightX, deskY + 0.006, dstPos.z + 0.034),
            new THREE.Vector3(dstPos.x, dstPos.y - 0.028, dstPos.z + 0.028),
            new THREE.Vector3(dstPos.x, dstPos.y, dstPos.z + 0.014),
          ],
          88, rad, wireMat, deskY + rad + 0.0015
        )
      );
      const usbcPlug = new THREE.Mesh(new THREE.BoxGeometry(0.0085, 0.0034, 0.016), plugMat);
      usbcPlug.position.set(dstPos.x, dstPos.y, dstPos.z + 0.007);
      rootGroup.add(usbcPlug);
    }

    return rootGroup;
  }

  function createFullSetup(options = {}) {
    const color = options.color || 'black';
    const caseType = options.pcCase || 'h9';       // 'h9' or 'fractal'
    const moboType = options.motherboard || 'amd'; // 'amd' or 'intel'
    const gpuType = options.gpu || '5090';         // '5090' or '4060ti'
    const psuType = options.psu || 'msi';          // 'msi' or 'thermaltake'
    const ramType = options.ram || 'royal';        // 'royal' or 'vengeance'
    const ramCount = options.ramCount || 2;        // 1, 2, or 4
    const mouseType = options.mouse || 'g502';     // 'g502' or 'prox2'
    const includeDesk = options.desk !== false;
    const includePeripherals = options.peripherals !== false;
    const includeStorage = options.storage !== false;
    const includeUps = options.ups !== false;
    const includeCables = options.cables !== false;
    const includeExternalCables = options.externalCables !== false;

    const root = new THREE.Group();
    root.name = 'PC_Studio_Full_Setup';

    const spinningRotors = [];
    const parts = {};

    if (includeDesk && typeof global.createGamingDesk === 'function') {
      parts.desk = global.createGamingDesk({ color });
      root.add(parts.desk);
    }

    const getAnchorPos = (anchorName, fallback) => {
      if (parts.desk) {
        const a = parts.desk.getObjectByName(anchorName);
        if (a) return a.position.clone();
      }
      return new THREE.Vector3(...fallback);
    };

    if (includePeripherals) {
      if (typeof global.createROGOledMonitor === 'function') {
        parts.monitor = global.createROGOledMonitor({ color });
        parts.monitor.position.copy(getAnchorPos('Anchor_Monitor', [-0.35, 0, -0.1]));
        root.add(parts.monitor);
      }
      if (typeof global.createCorsairK65Keyboard === 'function') {
        parts.keyboard = global.createCorsairK65Keyboard({ color });
        parts.keyboard.position.copy(getAnchorPos('Anchor_Keyboard', [-0.35, 0, 0.22]));
        root.add(parts.keyboard);
      }
      const mouseFactory =
        mouseType === 'prox2' && typeof global.createProX2Mouse === 'function'
          ? global.createProX2Mouse
          : global.createLogitechG502Mouse || global.createProX2Mouse;
      if (typeof mouseFactory === 'function') {
        parts.mouse = mouseFactory({ color });
        parts.mouse.position.copy(getAnchorPos('Anchor_Mouse', [-0.08, 0, 0.23]));
        root.add(parts.mouse);
      }
    }

    const towerAnchor = getAnchorPos('Anchor_PC_Tower', [0, 0, 0]);
    const caseFactory =
      caseType === 'fractal' && typeof global.createFractalNorth === 'function'
        ? global.createFractalNorth
        : global.createNZXTH9Flow;
    const pcCase = caseFactory({ color });
    pcCase.position.copy(towerAnchor);
    parts.pcCase = pcCase;
    root.add(pcCase);

    const isIntelBoard = moboType === 'intel' && typeof global.createIntelMotherboard === 'function';
    const moboAnchor = pcCase.getObjectByName('Anchor_Motherboard');
    if (moboAnchor) {
      parts.motherboard = isIntelBoard
        ? global.createIntelMotherboard({ color })
        : global.createAM5Motherboard({ color });
      parts.motherboard.position.set(0.002, 0.056, -0.055);
      moboAnchor.add(parts.motherboard);

      const cpuAnchor = parts.motherboard.getObjectByName('Anchor_CPU_Socket');
      if (cpuAnchor) {
        const cpuFactory =
          isIntelBoard && typeof global.createIntelCoreI9 === 'function'
            ? global.createIntelCoreI9
            : global.createAMDRyzen8000;
        parts.cpu = cpuFactory({
          color,
          model: isIntelBoard ? 'CORE i9-14900K' : 'RYZEN 7 8700G',
        });
        parts.cpu.position.set(-0.001, 0, 0);
        cpuAnchor.add(parts.cpu);

        const coolerFactory =
          isIntelBoard && typeof global.createIntelStockCooler === 'function'
            ? global.createIntelStockCooler
            : global.createAMDWraithStealth;
        parts.cooler = coolerFactory({ color });
        parts.cooler.rotation.z = -Math.PI / 2;
        parts.cooler.rotation.x = Math.PI / 2;
        parts.cooler.position.set(0.005, 0, 0);
        cpuAnchor.add(parts.cooler);
      }

      const m2Anchor = parts.motherboard.getObjectByName('Anchor_M2_Slot') || parts.motherboard;
      parts.ssd = global.createKingstonNV3SSD({ capacity: '500GB', color });
      parts.ssd.position.copy(
        m2Anchor === parts.motherboard
          ? new THREE.Vector3(0.0045, -0.005, -0.015)
          : new THREE.Vector3(0.0025, 0, 0)
      );
      m2Anchor.add(parts.ssd);

      const ramAnchor = parts.motherboard.getObjectByName('Anchor_RAM_Slots');
      if (ramAnchor) {
        const ramInfo = detectMotherboardRamSlots(parts.motherboard);
        const ramFactory =
          ramType === 'vengeance' && typeof global.createCorsairVengeanceDDR5 === 'function'
            ? global.createCorsairVengeanceDDR5
            : global.createTridentZ5RoyalDDR5 || global.createCorsairVengeanceDDR5;
        parts.ramMaster = ramFactory({ color });

        let slotIndices = [];
        if (ramCount >= ramInfo.count) {
          slotIndices = ramInfo.offsetsZ.map((_, idx) => idx);
        } else if (ramCount === 2) {
          slotIndices = ramInfo.recommended2StickIndices;
        } else {
          slotIndices = [ramInfo.recommended2StickIndices[0]];
        }

        slotIndices.forEach((slotIdx, idx) => {
          const stick = idx === 0 ? parts.ramMaster : parts.ramMaster.clone();
          stick.position.set(0.003, 0, ramInfo.offsetsZ[slotIdx]);
          ramAnchor.add(stick);
        });
      }

      const pcieAnchor = parts.motherboard.getObjectByName('Anchor_PCIe_Slot') || parts.motherboard;
      const gpuFactory =
        gpuType === '4060ti' && typeof global.createNvidiaRtx4060TiFE === 'function'
          ? global.createNvidiaRtx4060TiFE
          : global.createPNYRtx5090;
      parts.gpu = gpuFactory({ color });
      seatGpuInSlot(parts.gpu, pcieAnchor, parts.motherboard, isIntelBoard);
      pcieAnchor.add(parts.gpu);

      if (parts.gpu.userData && parts.gpu.userData.fanRotors) {
        parts.gpu.userData.fanRotors.forEach((r) => {
          r.userData.axis = 'y';
          spinningRotors.push(r);
        });
      }
    }

    const psuFactory =
      psuType === 'thermaltake' && typeof global.createThermaltakeSmart500W === 'function'
        ? global.createThermaltakeSmart500W
        : global.createMSIMPGA1000GS;
    parts.psu = psuFactory({ color });
    const psuAnchor = pcCase.getObjectByName('Anchor_PSU');
    if (psuAnchor) {
      parts.psu.position.set(0, 0, 0);
      psuAnchor.add(parts.psu);
    } else {
      parts.psu.position.set(-0.088, 0.145, -0.168);
      pcCase.add(parts.psu);
    }

    if (includeCables && parts.psu && parts.motherboard && parts.gpu) {
      parts.cables = buildRearCables(color, pcCase, parts.psu, parts.motherboard, parts.gpu);
      pcCase.add(parts.cables);
    }

    parts.rearIO = global.createRearIOShield();
    const ioAnchor = pcCase.getObjectByName('Anchor_Rear_IO');
    if (ioAnchor) {
      parts.rearIO.position.set(0, 0, 0);
      ioAnchor.add(parts.rearIO);
    } else {
      parts.rearIO.position.set(-0.022, 0.342, -0.244);
      pcCase.add(parts.rearIO);
    }

    if (includeStorage && typeof global.createWDBlueHDD === 'function') {
      parts.hdd = global.createWDBlueHDD({ capacity: '1.0TB' });
      parts.hdd.position.set(towerAnchor.x + 0.22, towerAnchor.y, towerAnchor.z - 0.14);
      parts.hdd.rotation.y = Math.PI;
      root.add(parts.hdd);
    }

    if (includeUps && typeof global.createAPCBN1350M2UPS === 'function') {
      parts.ups = global.createAPCBN1350M2UPS({ color });
      parts.ups.position.set(towerAnchor.x + 0.23, towerAnchor.y, towerAnchor.z + 0.15);
      root.add(parts.ups);
    }

    if (includeExternalCables && parts.rearIO) {
      parts.externalCables = buildExternalIOCables(
        pcCase,
        parts.rearIO,
        parts.monitor,
        parts.mouse,
        parts.hdd,
        parts.ups
      );
      root.add(parts.externalCables);
    }

    parts.fanMaster = global.createCorsairRS120ARGB({ color });
    let fanIdx = 0;
    const addFan = (pos, rot) => {
      const fan = fanIdx === 0 ? parts.fanMaster : parts.fanMaster.clone();
      fanIdx++;
      fan.position.set(...pos);
      fan.rotation.set(...rot);
      pcCase.add(fan);
      const rotor = fan.getObjectByName('Fan_Rotor');
      if (rotor) {
        rotor.userData.axis = 'z';
        spinningRotors.push(rotor);
      }
    };

    const customMounts = pcCase.userData && pcCase.userData.fanMounts;
    if (Array.isArray(customMounts) && customMounts.length > 0) {
      customMounts.forEach((m) => addFan(m.pos, m.rot));
    } else {
      addFan([0.072, 0.342, -0.228], [0, 0, 0]);
      [0.165, 0.287, 0.409].forEach((fy) => addFan([-0.032, fy, 0.138], [0, Math.PI / 2 - 0.32, 0]));
      [-0.122, 0.0, 0.122].forEach((fz) => addFan([0.038, 0.042, fz], [-Math.PI / 2, 0, 0]));
    }

    let hue = 0.55;
    root.setRGB = (hexOrColor, mode = 'solid', rainbowHue = hue) => {
      const c = hexOrColor instanceof THREE.Color ? hexOrColor : new THREE.Color(hexOrColor);
      if (pcCase.setRGB) pcCase.setRGB(c, mode);
      if (parts.motherboard && parts.motherboard.setRGB) parts.motherboard.setRGB(c, mode);
      if (parts.monitor && parts.monitor.setRGB) parts.monitor.setRGB(c, mode);
      if (parts.keyboard && parts.keyboard.setRGB) parts.keyboard.setRGB(c, mode, rainbowHue);
      if (parts.mouse && parts.mouse.setRGB) parts.mouse.setRGB(c, mode);
      if (parts.ups && parts.ups.setRGB) parts.ups.setRGB(c, mode);
      if (parts.fanMaster && parts.fanMaster.setRGB) parts.fanMaster.setRGB(c, mode);
      if (parts.ramMaster && parts.ramMaster.setRGB) parts.ramMaster.setRGB(c, mode);
      if (parts.gpu && parts.gpu.setRGB) parts.gpu.setRGB(c, mode);
    };

    root.update = (dt = 0.016, rgbMode = 'rainbow') => {
      const spin = dt * 18.0;
      for (let i = 0; i < spinningRotors.length; i++) {
        const r = spinningRotors[i];
        if (r.userData.axis === 'y') r.rotation.y -= spin;
        else r.rotation.z -= spin;
      }
      if (parts.cooler && parts.cooler.update) parts.cooler.update(dt);
      if (parts.psu && parts.psu.update) parts.psu.update(dt);
      if (parts.gpu && parts.gpu.update) parts.gpu.update(dt);

      if (rgbMode === 'rainbow') {
        hue = (hue + dt * 0.15) % 1;
        const c = new THREE.Color().setHSL(hue, 0.95, 0.58);
        root.setRGB(c, 'rainbow', hue);
      }
    };

    root.parts = parts;
    return root;
  }

  const readyPromise = (async () => {
    await ensureThreeJS();
    await Promise.all(PART_FILES.map((file) => loadScript(BASE_URL + file)));

    PCStudio.parts = {
      // Mobo/
      motherboard: global.createAM5Motherboard,
      amdMobo: global.createAM5Motherboard,
      intelMobo: global.createIntelMotherboard,

      // case/
      pcCase: global.createNZXTH9Flow,
      h9Case: global.createNZXTH9Flow,
      fractalNorth: global.createFractalNorth,

      // cooling/
      cooler: global.createAMDWraithStealth,
      amdCooler: global.createAMDWraithStealth,
      intelCooler: global.createIntelStockCooler,
      fan: global.createCorsairRS120ARGB,

      // cpu/
      cpu: global.createAMDRyzen8000,
      amdCpu: global.createAMDRyzen8000,
      intelCpu: global.createIntelCoreI9,

      // Gpu/
      gpu: global.createPNYRtx5090,
      rtx5090: global.createPNYRtx5090,
      rtx4060Ti: global.createNvidiaRtx4060TiFE,

      // powersupply/
      psu: global.createMSIMPGA1000GS,
      msiPsu: global.createMSIMPGA1000GS,
      thermaltakePsu: global.createThermaltakeSmart500W,

      // RAM-Memory/
      ram: global.createTridentZ5RoyalDDR5 || global.createCorsairVengeanceDDR5,
      royalRam: global.createTridentZ5RoyalDDR5,
      vengeanceRam: global.createCorsairVengeanceDDR5,
      ssd: global.createKingstonNV3SSD,
      hdd: global.createWDBlueHDD,

      // Misc/
      desk: global.createGamingDesk,
      monitor: global.createROGOledMonitor,
      keyboard: global.createCorsairK65Keyboard,
      mouse: global.createLogitechG502Mouse || global.createProX2Mouse,
      g502Mouse: global.createLogitechG502Mouse,
      prox2Mouse: global.createProX2Mouse,
      ioShield: global.createRearIOShield,
      ups: global.createAPCBN1350M2UPS,
    };

    return PCStudio;
  })();

  const PCStudio = {
    baseUrl: BASE_URL,
    ready: () => readyPromise,
    createFullSetup,
    async mountAll(scene, options = {}) {
      await readyPromise;
      const setup = createFullSetup(options);
      if (options.position) setup.position.set(...options.position);
      if (options.rotation) setup.rotation.set(...options.rotation);
      if (options.scale) setup.scale.setScalar(options.scale);
      scene.add(setup);
      return setup;
    },
    parts: {},
  };

  global.PCStudio = PCStudio;
})(window);
