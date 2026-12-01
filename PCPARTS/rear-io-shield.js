// PCPARTS/rear-io-shield.js — ATX Rear Motherboard I/O Shield Plate
// Ports: 2x Ethernet (RJ45), 2x Blue USB 3.0, 2x USB 2.0, 2x HDMI, 1x USB Type-C

function createRearIOShieldTexture() {
  const width = 256;
  const height = 880;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Brushed dark-anodized aluminum I/O shield plate
  ctx.fillStyle = '#181b20';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#333a45';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // Subtle vertical brushed metal grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let x = 8; x < width - 8; x += 4) {
    ctx.fillRect(x, 8, 1, height - 16);
  }

  // Port labels
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 18px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';

  ctx.fillText('HDMI 1   HDMI 2', width / 2, 118);
  ctx.fillText('LAN 1    LAN 2', width / 2, 315);
  ctx.fillText('USB 3.2 (10Gbps)', width / 2, 505);
  ctx.fillText('USB 2.0', width / 2, 685);
  ctx.fillText('USB-C', width / 2, 822);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds the Rear I/O Shield Plate (158mm H x 45mm W)
 * Local Orientation:
 *   -Z = Exterior rear face (ports face outward toward rear of case)
 *   +Y = Top of shield
 *    X = Width across the I/O cutout
 */
window.createRearIOShield = function () {
  const ioGroup = new THREE.Group();
  ioGroup.name = 'Motherboard_Rear_IO_Shield';

  const shieldW = 0.045; // 45mm standard ATX I/O width
  const shieldH = 0.158; // 158mm standard ATX I/O height
  const plateD = 0.0022;

  const shieldMat = new THREE.MeshStandardMaterial({
    map: createRearIOShieldTexture(),
    roughness: 0.36,
    metalness: 0.78,
  });

  const steelShellMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.24,
    metalness: 0.92,
  });

  const darkCavityMat = new THREE.MeshStandardMaterial({
    color: 0x07080a,
    roughness: 0.7,
    metalness: 0.2,
  });

  const blueUsbMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.35,
    metalness: 0.15,
  });

  const blackUsbMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.15,
  });

  const goldPinMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.22,
    metalness: 0.92,
  });

  const ledGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const ledAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  // Main I/O Shield Plate
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(shieldW, shieldH, plateD),
    shieldMat
  );
  plate.castShadow = true;
  plate.receiveShadow = true;
  ioGroup.add(plate);

  const zOut = -plateD / 2 - 0.0012;

  // Helper: HDMI Port
  const addHDMIPort = (px, py) => {
    const g = new THREE.Group();
    g.position.set(px, py, zOut);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.0145, 0.0052, 0.003), steelShellMat);
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.0128, 0.0036, 0.0032), darkCavityMat);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.0105, 0.001, 0.0033), goldPinMat);
    g.add(shell, cavity, tongue);
    ioGroup.add(g);
  };

  // Helper: Ethernet RJ45 Port with Link/Activity LEDs
  const addEthernetPort = (px, py) => {
    const g = new THREE.Group();
    g.position.set(px, py, zOut);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.0138, 0.0035), steelShellMat);
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.0135, 0.0112, 0.0037), darkCavityMat);
    const led1 = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.0016, 0.0038), ledGreenMat);
    led1.position.set(-0.0052, 0.0048, 0);
    const led2 = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.0016, 0.0038), ledAmberMat);
    led2.position.set(0.0052, 0.0048, 0);
    g.add(shell, cavity, led1, led2);
    ioGroup.add(g);
  };

  // Helper: USB Type-A Port (Blue = USB 3.2, Black = USB 2.0)
  const addUSBTypeAPort = (px, py, isBlue) => {
    const g = new THREE.Group();
    g.position.set(px, py, zOut);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.0142, 0.0064, 0.0032), steelShellMat);
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.0124, 0.0048, 0.0034), darkCavityMat);
    const tongue = new THREE.Mesh(
      new THREE.BoxGeometry(0.0112, 0.0016, 0.0035),
      isBlue ? blueUsbMat : blackUsbMat
    );
    tongue.position.y = 0.001;
    g.add(shell, cavity, tongue);
    ioGroup.add(g);
  };

  // Helper: USB Type-C Oval Port
  const addUSBTypeCPort = (px, py) => {
    const g = new THREE.Group();
    g.position.set(px, py, zOut);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.0092, 0.0034, 0.0032), steelShellMat);
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.0076, 0.0020, 0.0034), darkCavityMat);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.0062, 0.0007, 0.0035), goldPinMat);
    g.add(shell, cavity, tongue);
    ioGroup.add(g);
  };

  // 1. 2x HDMI Ports (Top row)
  addHDMIPort(-0.010, 0.062);
  addHDMIPort( 0.010, 0.062);

  // 2. 2x Ethernet RJ45 Ports (Second row)
  addEthernetPort(-0.0105, 0.032);
  addEthernetPort( 0.0105, 0.032);

  // 3. 2x Blue USB 3.2 Type-A Ports (Third row)
  addUSBTypeAPort(-0.010, -0.002, true);
  addUSBTypeAPort( 0.010, -0.002, true);

  // 4. 2x Black USB 2.0 Type-A Ports (Fourth row)
  addUSBTypeAPort(-0.010, -0.034, false);
  addUSBTypeAPort( 0.010, -0.034, false);

  // 5. 1x USB Type-C Port (Bottom center)
  addUSBTypeCPort(0, -0.062);

  return ioGroup;
};