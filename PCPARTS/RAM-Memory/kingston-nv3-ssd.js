// PCPARTS/kingston-nv3-ssd.js — Kingston NV3 PCIe 4.0 NVMe M.2 2280 SSD (500GB)

function createKingstonNV3LabelTexture(capacity = '500GB') {
  const width = 1024;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Crisp white background label
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, width, height);

  // Subtle top/bottom border lines
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, width, 4);
  ctx.fillRect(0, height - 4, width, 4);

  // "Kingston" bold wordmark
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 44px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kingston', 26, 54);

  // Signature Blue Kingston Rex Head Medallion
  const rx = 255;
  const ry = 54;
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(rx, ry, 28, 0, Math.PI * 2);
  ctx.fill();

  // Stylized white profile silhouette inside circle
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(rx - 10, ry + 16);
  ctx.lineTo(rx - 12, ry - 4);
  ctx.lineTo(rx - 2, ry - 16);
  ctx.lineTo(rx + 14, ry - 10);
  ctx.lineTo(rx + 12, ry + 2);
  ctx.lineTo(rx + 2, ry + 6);
  ctx.lineTo(rx + 8, ry + 16);
  ctx.closePath();
  ctx.fill();

  // "WARRANTY VOID IF REMOVED" micro-header
  ctx.fillStyle = '#334155';
  ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
  ctx.fillText('WARRANTY VOID IF REMOVED', 302, 34);

  // Capacity readout ("500GB") on top right
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 42px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(capacity, width - 28, 48);

  // "NV3" model title + dot matrix accent
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 46px "Segoe UI", Arial, sans-serif';
  ctx.fillText('NV3', 26, 118);

  ctx.fillStyle = '#64748b';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      ctx.beginPath();
      ctx.arc(134 + c * 11, 104 + r * 11, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // "PCIe 4.0 NVMe M.2" subtitle
  ctx.fillStyle = '#1e293b';
  ctx.font = '600 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PCIe 4.0 NVMe M.2', 26, 154);

  // Regulatory compliance badges (CE, UKCA, 10, FCC, NVMe, RoHS)
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CE', 26, 206);

  ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('UK', 102, 195);
  ctx.fillText('CA', 102, 217);

  // RoHS "10" circle
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(166, 205, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('10', 152, 206);

  // FCC + nvm EXPRESS + PCI EXPRESS marks
  ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('FC', 238, 198);
  ctx.font = 'italic 800 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText('nvm', 282, 198);
  ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
  ctx.fillText('EXPRESS', 284, 216);

  ctx.font = '700 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PCIe  CAN ICES-3 (B)/NMB-3 (B)', 365, 206);

  // WEEE crossed-out bin icon on bottom right
  const bx = width - 64;
  const by = 200;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(bx - 12, by - 16, 24, 32);
  ctx.beginPath();
  ctx.moveTo(bx - 20, by - 22);
  ctx.lineTo(bx + 20, by + 22);
  ctx.moveTo(bx + 20, by - 22);
  ctx.lineTo(bx - 20, by + 22);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds the Kingston NV3 PCIe 4.0 NVMe M.2 2280 SSD
 * Dimensions: 80mm L (Z) x 22mm W (Y) x 2.3mm H (X when mounted vertically on motherboard)
 * Local Orientation:
 *   +X = Top label face (faces outward toward glass when mounted on motherboard)
 *   +Z = M-key gold edge connector (inserts into M.2 socket)
 *   -Z = Semicircular mounting standoff notch
 */
window.createKingstonNV3SSD = function (options = {}) {
  const capacity = options.capacity || '500GB';

  const ssdGroup = new THREE.Group();
  ssdGroup.name = 'Kingston_NV3_M2_SSD';

  const lenZ = 0.080;   // 80mm (2280 form factor)
  const widY = 0.022;   // 22mm width
  const pcbX = 0.0011;  // 1.1mm fiberglass PCB thickness

  // --- Materials ---
  const bluePcbMat = new THREE.MeshStandardMaterial({
    color: 0x0b4f9f,
    roughness: 0.34,
    metalness: 0.22,
  });

  const goldPinMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.22,
    metalness: 0.92,
  });

  const siliconIcMat = new THREE.MeshStandardMaterial({
    color: 0x181a1f,
    roughness: 0.32,
    metalness: 0.35,
  });

  const smdCapMat = new THREE.MeshStandardMaterial({
    color: 0x9a7b4f,
    roughness: 0.4,
    metalness: 0.5,
  });

  const labelMat = new THREE.MeshStandardMaterial({
    map: createKingstonNV3LabelTexture(capacity),
    roughness: 0.28,
    metalness: 0.05,
  });

  // --- 1. Royal-Blue M.2 2280 PCB with Semicircular Mounting Notch & M-Key Slot ---
  const shape = new THREE.Shape();
  const hz = lenZ / 2;
  const hy = widY / 2;
  const notchR = 0.0018;

  // Draw 2D silhouette in (Z, Y) plane, then extrude along X
  shape.moveTo(-hz, -hy);
  shape.lineTo(hz - 0.004, -hy);
  shape.lineTo(hz - 0.004, -hy + 0.0015);
  shape.lineTo(hz, -hy + 0.0015);

  // M-key slot cutout near top of connector edge (+Z, +Y)
  shape.lineTo(hz, hy - 0.0055);
  shape.lineTo(hz - 0.0038, hy - 0.0055);
  shape.lineTo(hz - 0.0038, hy - 0.0042);
  shape.lineTo(hz, hy - 0.0042);

  shape.lineTo(hz, hy - 0.0015);
  shape.lineTo(hz - 0.004, hy - 0.0015);
  shape.lineTo(hz - 0.004, hy);
  shape.lineTo(-hz, hy);

  // Semicircular mounting standoff cutout at -Z center
  shape.lineTo(-hz, notchR);
  shape.absarc(-hz, 0, notchR, Math.PI / 2, -Math.PI / 2, true);
  shape.lineTo(-hz, -hy);
  shape.closePath();

  const pcbGeo = new THREE.ExtrudeGeometry(shape, {
    depth: pcbX,
    bevelEnabled: false,
  });
  // ExtrudeGeometry extrudes along +Z from 2D (x, y); rotate so 2D x -> +Z, 2D y -> +Y, depth -> +X
  pcbGeo.rotateY(-Math.PI / 2);
  pcbGeo.translate(pcbX / 2, 0, 0);

  const pcbMesh = new THREE.Mesh(pcbGeo, bluePcbMat);
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  ssdGroup.add(pcbMesh);

  // Gold-plated half-moon grounding ring around the -Z mounting screw notch
  const notchRing = new THREE.Mesh(
    new THREE.RingGeometry(notchR, notchR + 0.0011, 20, 1, -Math.PI / 2, Math.PI),
    goldPinMat
  );
  notchRing.rotation.y = Math.PI / 2;
  notchRing.position.set(pcbX / 2 + 0.0001, 0, -hz);
  ssdGroup.add(notchRing);

  // --- 2. Gold M-Key Edge Connector Pins (+Z end) ---
  const pinGeo = new THREE.BoxGeometry(pcbX + 0.0002, 0.00045, 0.0034);
  // Lower long pin bank (28 pins)
  for (let i = 0; i < 28; i++) {
    const py = -hy + 0.0022 + i * 0.00048;
    const pin = new THREE.Mesh(pinGeo, goldPinMat);
    pin.position.set(0, py, hz - 0.0018);
    ssdGroup.add(pin);
  }
  // Upper short M-key pin bank (5 pins)
  for (let i = 0; i < 5; i++) {
    const py = hy - 0.0036 + i * 0.00048;
    const pin = new THREE.Mesh(pinGeo, goldPinMat);
    pin.position.set(0, py, hz - 0.0018);
    ssdGroup.add(pin);
  }

  // --- 3. Controller IC, 3D NAND Flash Package & SMD Capacitors ---
  const icH = 0.0009;
  const controllerIC = new THREE.Mesh(new THREE.BoxGeometry(icH, 0.009, 0.011), siliconIcMat);
  controllerIC.position.set(pcbX / 2 + icH / 2, -0.002, 0.016);
  ssdGroup.add(controllerIC);

  const nandIC = new THREE.Mesh(new THREE.BoxGeometry(icH, 0.012, 0.015), siliconIcMat);
  nandIC.position.set(pcbX / 2 + icH / 2, -0.001, -0.006);
  ssdGroup.add(nandIC);

  for (let c = 0; c < 6; c++) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.0006, 0.0012, 0.0008), smdCapMat);
    cap.position.set(pcbX / 2 + 0.0003, -0.007 + (c % 3) * 0.003, 0.025 + Math.floor(c / 3) * 0.003);
    ssdGroup.add(cap);
  }

  // --- 4. Full-Length Kingston NV3 White Specification Label ---
  const labelGeo = new THREE.PlaneGeometry(0.068, 0.0185);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.rotation.y = Math.PI / 2;
  labelMesh.position.set(pcbX / 2 + icH + 0.00015, 0.0004, -0.001);
  ssdGroup.add(labelMesh);

  return ssdGroup;
};