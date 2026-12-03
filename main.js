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
    'PCPARTS/cooling/lian-li-uni-fan-sl-infinity.js',

    // cpu/
    'PCPARTS/cpu/amd-ryzen-8000.js',
    'PCPARTS/cpu/intel-core-i9.js',
    'PCPARTS/cpu/intel-core-i7.js',
    'PCPARTS/cpu/intel-core-lga1200.js',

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
    const channelX = isSingleChamber ? -0.092 : -0.078;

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

  function createFullSetup(options = {}) {
    const color = options.color || 'black';
    const caseType = options.pcCase || 'h9';       // 'h9' or 'north'
    const moboType = options.motherboard || 'amd'; // 'amd' or 'intel'
    const fanType = options.fan || 'lianli';       // 'lianli' or 'corsair'
    const mouseType = options.mouse || 'g502';     // 'g502' or 'prox2'
    const includeDesk = options.desk !== false;
    const includePeripherals = options.peripherals !== false;
    const includeCables = options.cables !== false;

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

    const caseFactory =
      caseType === 'north' && typeof global.createFractalNorth === 'function'
        ? global.createFractalNorth
        : global.createNZXTH9Flow;
    const pcCase = caseFactory({ color });
    pcCase.position.copy(getAnchorPos('Anchor_PC_Tower', [0, 0, 0]));
    parts.pcCase = pcCase;
    root.add(pcCase);

    const moboAnchor = pcCase.getObjectByName('Anchor_Motherboard');
    if (moboAnchor) {
      const isIntel = moboType === 'intel';
      parts.motherboard =
        isIntel && typeof global.createIntelMotherboard === 'function'
          ? global.createIntelMotherboard({ color })
          : global.createAM5Motherboard({ color });
      parts.motherboard.position.set(0.002, 0.056, -0.055);
      moboAnchor.add(parts.motherboard);

      const cpuAnchor = parts.motherboard.getObjectByName('Anchor_CPU_Socket');
      if (cpuAnchor) {
        const cpuFactory =
          isIntel && typeof global.createIntelCoreI9 === 'function'
            ? global.createIntelCoreI9
            : global.createAMDRyzen8000;
        parts.cpu = cpuFactory({
          model: isIntel ? 'CORE ULTRA 9' : 'RYZEN 7 8700G',
          color,
        });
        parts.cpu.position.set(-0.001, 0, 0);
        cpuAnchor.add(parts.cpu);

        const coolerFactory =
          isIntel && typeof global.createIntelStockCooler === 'function'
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
        const ramFactory =
          typeof global.createTridentZ5RoyalDDR5 === 'function'
            ? global.createTridentZ5RoyalDDR5
            : global.createCorsairVengeanceDDR5;
        parts.ramMaster = ramFactory({ color });
        const slotOffsets =
          parts.motherboard.userData && parts.motherboard.userData.ramSlots
            ? parts.motherboard.userData.ramSlots.recommended2StickIndices.map(
                (i) => parts.motherboard.userData.ramSlots.offsetsZ[i]
              )
            : [-0.0065, 0.0065];
        slotOffsets.forEach((oz, idx) => {
          const stick = idx === 0 ? parts.ramMaster : parts.ramMaster.clone();
          stick.position.set(0.003, 0, oz);
          ramAnchor.add(stick);
        });
      }

      const pcieAnchor = parts.motherboard.getObjectByName('Anchor_PCIe_Slot') || parts.motherboard;
      parts.gpu = global.createPNYRtx5090({ color });
      const yDrop = isIntel ? -0.022 : 0;
      parts.gpu.position.copy(
        pcieAnchor === parts.motherboard
          ? new THREE.Vector3(0.008, -0.025, -0.12)
          : new THREE.Vector3(0.004, -0.004 + yDrop, 0.002)
      );
      pcieAnchor.add(parts.gpu);

      if (parts.gpu.userData && parts.gpu.userData.fanRotors) {
        parts.gpu.userData.fanRotors.forEach((r) => {
          r.userData.axis = 'y';
          spinningRotors.push(r);
        });
      }
    }

    parts.psu = global.createMSIMPGA1000GS({ color });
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

    const fanFactory =
      fanType === 'corsair' && typeof global.createCorsairRS120ARGB === 'function'
        ? global.createCorsairRS120ARGB
        : global.createLianLiUniFanSlInfinity || global.createCorsairRS120ARGB;

    if (typeof fanFactory === 'function') {
      parts.fanMaster = fanFactory({ color });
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
    }

    let hue = 0.55;
    root.setRGB = (hexOrColor, mode = 'solid', rainbowHue = hue) => {
      const c = hexOrColor instanceof THREE.Color ? hexOrColor : new THREE.Color(hexOrColor);
      if (pcCase.setRGB) pcCase.setRGB(c, mode);
      if (parts.motherboard && parts.motherboard.setRGB) parts.motherboard.setRGB(c, mode);
      if (parts.monitor && parts.monitor.setRGB) parts.monitor.setRGB(c, mode);
      if (parts.keyboard && parts.keyboard.setRGB) parts.keyboard.setRGB(c, mode, rainbowHue);
      if (parts.mouse && parts.mouse.setRGB) parts.mouse.setRGB(c, mode);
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
      nzxtH9Flow: global.createNZXTH9Flow,
      fractalNorth: global.createFractalNorth,

      // cooling/
      cooler: global.createAMDWraithStealth,
      amdCooler: global.createAMDWraithStealth,
      intelCooler: global.createIntelStockCooler,
      fan: global.createLianLiUniFanSlInfinity || global.createCorsairRS120ARGB,
      lianLiFan: global.createLianLiUniFanSlInfinity,
      corsairFan: global.createCorsairRS120ARGB,

      // cpu/
      cpu: global.createAMDRyzen8000,
      amdCpu: global.createAMDRyzen8000,
      intelCoreI9: global.createIntelCoreI9,
      intelCoreI7: global.createIntelCoreI7,
      intelCoreLga1200: global.createIntelCoreLga1200,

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
      tridentZ5Ram: global.createTridentZ5RoyalDDR5,
      corsairRam: global.createCorsairVengeanceDDR5,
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
