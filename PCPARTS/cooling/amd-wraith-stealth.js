// PCPARTS/amd-wraith-stealth.js — AMD Wraith Stealth Low-Profile Down-Draft CPU Cooler

function createAMDCoolerLogoTexture(fontSize = 46, subtle = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = subtle ? '#7b828e' : '#f1f5f9';
  ctx.font = `900 ${fontSize}px "Arial Black", "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AMD', canvas.width / 2 - 14, canvas.height / 2 + 2);

  // Geometric AMD arrow mark on the right
  const ax = canvas.width / 2 + 54;
  const ay = canvas.height / 2;
  const s = fontSize * 0.34;
  ctx.beginPath();
  ctx.moveTo(ax - s, ay - s);
  ctx.lineTo(ax + s, ay - s);
  ctx.lineTo(ax + s, ay + s);
  ctx.lineTo(ax + s * 0.25, ay + s * 0.25);
  ctx.lineTo(ax + s * 0.25, ay - s * 0.25);
  ctx.lineTo(ax - s * 0.25, ay - s * 0.25);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(ax - s, ay - s * 0.1);
  ctx.lineTo(ax - s * 0.25, ay - s * 0.1);
  ctx.lineTo(ax - s * 0.25, ay + s * 0.25);
  ctx.lineTo(ax + s * 0.1, ay + s * 0.25);
  ctx.lineTo(ax + s * 0.1, ay + s);
  ctx.lineTo(ax - s, ay + s);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds the AMD Wraith Stealth CPU Cooler
 * Orientation:
 *   Y = 0 sits flush on top of the Ryzen CPU IHS (heatspreader)
 *   +Y extends upward into the main chamber (54mm total height)
 */
window.createAMDWraithStealth = function () {
  const coolerGroup = new THREE.Group();
  coolerGroup.name = 'AMD_Wraith_Stealth_Cooler';

  // --- Materials ---
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0cc,
    roughness: 0.32,
    metalness: 0.88,
  });

  const copperSlugMat = new THREE.MeshStandardMaterial({
    color: 0xc87544,
    roughness: 0.28,
    metalness: 0.92,
  });

  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.48,
    metalness: 0.18,
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x121417,
    roughness: 0.38,
    metalness: 0.22,
  });

  const screwSteelMat = new THREE.MeshStandardMaterial({
    color: 0x8e96a4,
    roughness: 0.3,
    metalness: 0.85,
  });

  // --- 1. Extruded Radial Aluminum Heatsink Core & Fin Stack ---
  const heatsinkH = 0.024;
  const coreRadius = 0.022;

  // Copper thermal base contact disk
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, 0.002, 24),
    copperSlugMat
  );
  basePlate.position.y = 0.001;
  coolerGroup.add(basePlate);

  // Solid aluminum central thermal column
  const centerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, heatsinkH, 24),
    aluminumMat
  );
  centerCore.position.y = heatsinkH / 2;
  centerCore.castShadow = true;
  centerCore.receiveShadow = true;
  coolerGroup.add(centerCore);

  // 52x Radial extruded aluminum cooling fins clipped to the square-ish AM5 footprint
  const finCount = 52;
  const maxFinR = 0.045;
  const finGeo = new THREE.BoxGeometry(0.0011, heatsinkH - 0.001, maxFinR - coreRadius);
  for (let i = 0; i < finCount; i++) {
    const angle = (i / finCount) * Math.PI * 2;
    // Clip corners slightly to match the Wraith Stealth's octagonal/square perimeter
    const cornerScale = 0.88 + 0.12 * Math.abs(Math.cos(angle * 2));
    const finLen = (maxFinR - coreRadius) * cornerScale;
    const fin = new THREE.Mesh(finGeo, aluminumMat);
    fin.scale.z = cornerScale;
    const midR = coreRadius + finLen / 2;
    fin.position.set(Math.sin(angle) * midR, heatsinkH / 2 + 0.0005, Math.cos(angle) * midR);
    fin.rotation.y = angle;
    fin.castShadow = true;
    fin.receiveShadow = true;
    coolerGroup.add(fin);
  }

  // --- 2. 4x Spring-Loaded AM4/AM5 Mounting Ears & Phillips Screws ---
  // AM5 rectangular mounting hole spacing (~90mm x 54mm)
  const mountCoords = [
    [-0.045, -0.027],
    [ 0.045, -0.027],
    [-0.045,  0.027],
    [ 0.045,  0.027],
  ];

  mountCoords.forEach(([mx, mz]) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(mx, 0, mz);

    // Cast aluminum mounting bracket arm
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.004, 0.014), aluminumMat);
    bracket.position.y = 0.008;
    earGroup.add(bracket);

    // Threaded steel standoff shaft
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0022, 0.0022, 0.024, 12),
      screwSteelMat
    );
    shaft.position.y = 0.011;
    earGroup.add(shaft);

    // Coiled retention spring rings
    for (let r = 0; r < 4; r++) {
      const coil = new THREE.Mesh(
        new THREE.TorusGeometry(0.0036, 0.0007, 8, 16),
        screwSteelMat
      );
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 0.011 + r * 0.0024;
      earGroup.add(coil);
    }

    // Black thumb-screw cap with Phillips cross recess
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0062, 0.0062, 0.0045, 20),
      shroudMat
    );
    cap.position.y = 0.022;
    cap.castShadow = true;
    earGroup.add(cap);

    const slot1 = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.0008, 0.0012), screwSteelMat);
    slot1.position.y = 0.0243;
    earGroup.add(slot1);

    const slot2 = new THREE.Mesh(new THREE.BoxGeometry(0.0012, 0.0008, 0.006), screwSteelMat);
    slot2.position.y = 0.0243;
    earGroup.add(slot2);

    coolerGroup.add(earGroup);
  });

  // --- 3. Cylindrical Matte-Black Fan Shroud & Signature Top AMD Logo Tab ---
  const shroudY = heatsinkH - 0.002;
  const shroudH = 0.030;
  const outerR = 0.0475;
  const innerR = 0.0432;

  // Hollow cylindrical shroud wall (LatheGeometry so it's solid inside & out)
  const shroudProfile = [
    new THREE.Vector2(innerR, 0),
    new THREE.Vector2(outerR, 0),
    new THREE.Vector2(outerR, shroudH),
    new THREE.Vector2(innerR, shroudH),
    new THREE.Vector2(innerR, 0),
  ];
  const shroudGeo = new THREE.LatheGeometry(shroudProfile, 48);
  const shroudMesh = new THREE.Mesh(shroudGeo, shroudMat);
  shroudMesh.position.y = shroudY;
  shroudMesh.castShadow = true;
  shroudMesh.receiveShadow = true;
  coolerGroup.add(shroudMesh);

  // Raised AMD logo bezel tab on the top-rear edge of the shroud (matching photo)
  const logoTab = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.004, 0.011),
    shroudMat
  );
  logoTab.position.set(0, shroudY + shroudH + 0.0012, -outerR + 0.002);
  coolerGroup.add(logoTab);

  const rimLogoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.028, 0.007),
    new THREE.MeshBasicMaterial({ map: createAMDCoolerLogoTexture(48, false), transparent: true })
  );
  rimLogoPlane.rotation.x = -Math.PI / 2;
  rimLogoPlane.position.set(0, shroudY + shroudH + 0.0033, -outerR + 0.002);
  coolerGroup.add(rimLogoPlane);

  // 4x Stator support struts under the fan hub
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 2 + Math.PI / 4;
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.0024, 0.003, innerR - 0.016),
      shroudMat
    );
    strut.position.set(
      Math.sin(a) * (0.016 + (innerR - 0.016) / 2),
      shroudY + 0.003,
      Math.cos(a) * (0.016 + (innerR - 0.016) / 2)
    );
    strut.rotation.y = a;
    coolerGroup.add(strut);
  }

  // --- 4. 7-Blade Matte-Black Rotor & Center AMD Hub ---
  const rotorGroup = new THREE.Group();
  rotorGroup.name = 'Wraith_Stealth_Rotor';
  rotorGroup.position.y = shroudY + shroudH * 0.56;
  coolerGroup.add(rotorGroup);

  const hubR = 0.0195;
  const hubH = 0.017;
  const hubMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(hubR, hubR, hubH, 32),
    shroudMat
  );
  hubMesh.castShadow = true;
  rotorGroup.add(hubMesh);

  // Subtle dark-silver AMD decal on center rotor hub
  const hubLogoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.026, 0.0065),
    new THREE.MeshBasicMaterial({ map: createAMDCoolerLogoTexture(48, true), transparent: true })
  );
  hubLogoPlane.rotation.x = -Math.PI / 2;
  hubLogoPlane.position.y = hubH / 2 + 0.0002;
  rotorGroup.add(hubLogoPlane);

  // 7x Swept high-static-pressure fan blades
  const bladeCount = 7;
  const bladeLen = innerR - hubR - 0.0018;
  const bladeGeo = new THREE.BoxGeometry(0.014, 0.0016, bladeLen);
  for (let b = 0; b < bladeCount; b++) {
    const angle = (b / bladeCount) * Math.PI * 2;
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.y = angle;

    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.set(0.002, 0, hubR + bladeLen / 2);
    blade.rotation.z = 0.52; // Down-draft pitch angle
    blade.rotation.y = -0.24; // Forward sweep
    blade.castShadow = true;
    bladeHolder.add(blade);

    rotorGroup.add(bladeHolder);
  }

  // --- 5. Animation Hook ---
  coolerGroup.update = function (dt = 0.016) {
    rotorGroup.rotation.y -= dt * 14.0;
  };

  return coolerGroup;
};