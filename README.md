# Pc-Part-Models — 3D PC & Gaming Studio Builder (Three.js)

[![Three.js](https://img.shields.io/badge/Three.js-r147-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/Shyshypika/Pc-Part-Models/badge)](https://www.jsdelivr.com/package/gh/Shyshypika/Pc-Part-Models)
[![3D Print Ready](https://img.shields.io/badge/Export-Binary%20.STL%20%7C%203D%20Relief%20Legends-0284c7)](#3d-printing--stl-converter-stlhtml)
[![Zero Build](https://img.shields.io/badge/Build-Zero--Bundler%20%7C%20Vanilla%20JS-10b981)](#quick-start-one-line-jsdelivr-cdn-setup)
[![100% Open Source](https://img.shields.io/badge/Open_Source-100%25-10b981?logo=opensourceinitiative&logoColor=white)](https://github.com/Shyshypika/Pc-Part-Models)

A modular, zero-build **3D PC & Gaming Desk Studio** built with **Three.js (`r147`)**, inspired by **BuildCores**. Every hardware component, storage drive, UPS unit, and desk peripheral is procedurally generated as a standalone JavaScript module inside `PCPARTS/`—meaning zero external `.glb`/`.gltf` model downloads, lightweight instant loading, full real-time customization, and direct **Binary `.stl` export for 3D printing** (complete with raised 3D keycap letters and texture legends).

Load everything into any Three.js scene via a single **jsDelivr** `<script>` tag, download the **[v1.0.0 release package](https://github.com/Shyshypika/Pc-Part-Models/releases/tag/v1.0.0)** for offline/self-hosted use if jsDelivr is blocked, export slicer-ready `.stl` files via `stl.html`, or open `index.html` straight from `file://` without a bundler or dev server.

> **Work in Progress / Roadmap:** More GPUs, motherboards, cases, coolers, and peripherals are actively planned and will continue to be added to `PCPARTS/` over time.

---

## Table of Contents

- [Quick Start (One-Line jsDelivr CDN Setup)](#quick-start-one-line-jsdelivr-cdn-setup)
- [Download Release Package / Local Usage (`v1.0.0`)](#download-release-package--local-usage-v100)
- [3D Printing & STL Converter (`stl.html`)](#3d-printing--stl-converter-stlhtml)
- [Key Features](#key-features)
- [Repository Structure](#repository-structure)
- [Mounting Individual Parts via `PCStudio`](#mounting-individual-parts-via-pcstudio)
- [RGB Lighting & Animation API](#rgb-lighting--animation-api)
- [Built-In Mount Anchors](#built-in-mount-anchors)
- [Running `index.html` Locally](#running-indexhtml-locally)
- [Contributing New Parts](#contributing-new-parts)

---

## Quick Start (One-Line jsDelivr CDN Setup)

Include `main.js` from jsDelivr in any HTML file. It automatically loads **Three.js `r147`** (`OrbitControls` + `RoomEnvironment`), fetches every part module inside `PCPARTS/`, and exposes the global `PCStudio` API.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>3D PC Studio</title>
  <style>
    body { margin: 0; overflow: hidden; background: #0d0f13; }
  </style>
  <!-- 1. Load main.js via jsDelivr (automatically loads Three.js + all PCPARTS) -->
  <script src="[https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@v1.0.0/main.js](https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@v1.0.0/main.js)"></script>
</head>
<body>
  <script>
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.01, 20);
    camera.position.set(0.32, 1.34, 1.65);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 2.2);
    light.position.set(1.3, 2.8, 1.6);
    light.castShadow = true;
    scene.add(light);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0.05, 0.88, 0);

    // 2. Mount the entire desk, PC tower, peripherals, and cables:
    let setup;
    PCStudio.mountAll(scene, {
      color: 'black',          // 'black' or 'white'
      pcCase: 'h9',            // 'h9' (NZXT H9 Flow) or 'north' (Fractal North)
      motherboard: 'amd',      // 'amd' | 'intel' | 'intel-blue' | 'qualcomm'
      cpu: 'ryzen9000',        // 'ryzen9000' | 'ryzen8000' | 'snapdragon' | 'i9' | 'i7' | 'lga1200'
      ssd: 'kingston',         // 'kingston' | 'samsung980'
      ram: 'trident',          // 'trident' | 'corsair'
      ramCount: 2,             // 1, 2, or 4 sticks
      gpu: 'rtx5090',          // 'rtx5090' | 'rtx4060ti'
      fan: 'lianli',           // 'lianli' (UNI FAN SL-Infinity 120) or 'corsair' (RS120 ARGB)
      fanCount: 7,             // 1..7 (defaults to all case mounts)
      fanFlow: 'standard',     // 'standard' | 'all-intake' | 'all-exhaust' | 'reverse'
      psu: 'msi',              // 'msi' (1000W) | 'thermaltake' (500W)
      monitor: 'rog',          // 'rog' (ASUS ROG Swift 27" OLED) | 'asus' (ASUS VZ249HE 24" IPS)
      mouse: 'g502',           // 'g502' (Logitech G502 HERO) | 'prox2' (Logitech G PRO X2)
      desk: true,              // false = spawn PC tower alone at y = 0
      peripherals: true,       // Monitor, Corsair K65 keyboard, Logitech mouse
      hdd: true,               // Desk external WD Blue 3.5" SATA HDD
      ups: true,               // Desk APC Back-UPS Pro BN1350M2
      cables: true,            // Rear-chamber sleeved PSU ribbons + external desk I/O cables
      position: [0, 0, 0]
    }).then((result) => {
      setup = result;
    });

    // 3. Animate spinning fans and synced RGB lighting in your render loop:
    let last = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      if (setup) setup.update(dt, 'rainbow'); // 'rainbow', 'solid', or 'off'
      controls.update();
      renderer.render(scene, camera);
    }
    animate(last);
  </script>
</body>
</html>
```

> **CDN Versioning Tip:** Use `@v1.0.0` (or a specific commit hash) in `https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@v1.0.0/main.js` instead of `@main` to pin versions and avoid CDN cache delays.

---

## Download Release Package / Local Usage (`v1.0.0`)

**If jsDelivr doesn't work** (for example, if `cdn.jsdelivr.net` is blocked by a school/corporate firewall, offline environment, or sandboxed online HTML editor), just download the packaged release directly from GitHub:

* **Download Package:** **[Pc-Part-Models v1.0.0 Release](https://github.com/Shyshypika/Pc-Part-Models/releases/tag/v1.0.0)**

### Option A: Use `main.js` Locally with the Downloaded Package
1. Download and extract the **`v1.0.0`** release archive from the link above.
2. Keep `main.js` and the **`PCPARTS/`** folder in the same directory as your HTML file, and point your `<script>` tag to `./main.js`:
   ```html
   <script src="./main.js"></script>
   ```
3. Start a local web server in that folder (browsers require HTTP/HTTPS to load relative script modules):
   ```bash
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

### Option B: Import Individual `PCPARTS/` Files Directly
If you only need one or two parts without using `main.js`, copy the **`PCPARTS/`** folder from the [v1.0.0 release](https://github.com/Shyshypika/Pc-Part-Models/releases/tag/v1.0.0) into your project and load Three.js `r147` plus whichever part `.js` scripts you need:

```html
<script src="[https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js](https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js)"></script>
<script src="./PCPARTS/Gpu/pny-rtx-5090.js"></script>
<script src="./PCPARTS/cooling/lian-li-uni-fan-sl-infinity.js"></script>

<script>
  const gpu = window.createPNYRtx5090();
  scene.add(gpu);

  const fan = window.createLianLiUniFanSlInfinity({ color: 'black' });
  fan.position.set(0.25, 0.1, 0);
  scene.add(fan);
</script>
```

---

## 3D Printing & STL Converter (`stl.html`)

Turn any procedural `PCPARTS/*.js` module into a slicer-ready **Binary `.stl`** file directly in the browser—accessible from the **🧊 Open STL 3D Print Converter** button in `index.html` or by opening `stl.html` directly.

* **Automatic Unit & Axis Conversion:** Scales meter-based models (`1 unit = 1m`) by `1000×` to millimeters (`mm`), converts Three.js `Y-up` coordinates to standard 3D printing `Z-up` orientation, and grounds the base flat on `Z = 0` for Cura, PrusaSlicer, and Bambu Studio.
* **Texture-to-3D Raised Lettering & Keycap Legends:** Scans procedural `<canvas>` textures mapped onto surfaces (such as every individual keycap on `corsair-k65-keyboard.js`, the LCD readout on `apc-bn1350m2-ups.js`, and branding labels on GPUs/coolers) and extrudes the printed characters upward as solid 3D relief (`0.2 mm – 2.0 mm`) so letters print physically and support dual-color filament swaps.
* **Live Mesh & Dimension Inspector:** Preview triangle wireframes, toggle tempered glass or unmapped 2D decal planes, choose scale presets (`1000×` real size down to `100×` desktop miniature), and verify exact `X × Y × Z mm` dimensions before downloading.

---

## Key Features

* **100% Procedural Geometry:** Every component—from heatsinks, PCB traces, and swept fan blades to keycaps, backlit LCD displays, braided cables, and tempered glass panels—is built purely with Three.js primitives and procedural `<canvas>` textures. No external 3D model files or CORS errors on `file://`.
* **True-to-Scale Dimensions:** Modeled in real-world meters (`1 unit = 1 meter`) so parts fit accurately inside cases, on desks, and on 3D printer build plates without clipping.
* **Browser-Based Binary STL Exporter (`stl.html`):** Convert single `.js` part scripts or batch-load the entire `PCPARTS/` folder into `.stl` files with extruded 3D keycap letters and surface legends.
* **Dynamic Local Folder Scanner & Inspector:** Click **Scan Local PCPARTS Folder** inside `index.html` to auto-discover new `.js` part modules across subfolders, swap components live in the full build, control fan counts (`1x–7x`) and airflow directions (`Standard`, `All Intake`, `All Exhaust`, `Reversed`), or inspect any single part in isolation.
* **Interactive Dual-End Cable Router & Fine-Tuner:** Click **Tune / Plug Cables** in `index.html` to re-route external I/O cables between Rear I/O / GPU ports and desk devices, click either plug head in 3D (PC Rear I/O end or Device/UPS Top end), and nudge `X` / `Y` / `Z` offsets independently.
* **Unified RGB Sync & Live Animations:** Supports real-time lighting modes (`'rainbow'`, `'solid'`, `'off'`), Matte Black / Matte White colorways, spinning case/GPU/CPU/PSU fan rotors, rear-chamber sleeved PSU ribbons, and desk-clamped external I/O cables.
* **Snap-Fit Mount Anchors:** Built-in `THREE.Object3D` anchor nodes on the desk, case, and motherboard align components automatically and detect 2-slot, 4-slot, or onboard SOM memory layouts.

---

## Repository Structure

```text
├── index.html                                    # Full interactive studio UI, folder scanner, dual-end cable tuner & STL link
├── stl.html                                      # Browser-based PCPART.js -> Binary .STL converter with 3D raised legends
├── main.js                                       # All-in-one jsDelivr & local loader + PCStudio API
├── README.md                                     # Repository documentation
└── PCPARTS/
    ├── Mobo/
    │   ├── am5-motherboard.js                    # ASRock B650M-HDV/M.2 Micro-ATX AM5 motherboard
    │   ├── intel-motherboard.js                  # Intel LGA1700 ATX motherboard (4-slot DDR5)
    │   ├── intel-desktop-blue-mobo.js            # Classic blue PCB Intel Micro-ATX desktop board
    │   └── qualcomm-snapdragon-som-board.js      # Qualcomm Snapdragon SOM carrier board (SA8064)
    ├── case/
    │   ├── nzxt-h9-flow.js                       # NZXT H9 Flow dual-chamber tempered glass case
    │   └── fractal-north.js                      # Fractal Design North mesh/walnut/oak mid-tower case
    ├── cooling/
    │   ├── amd-wraith-stealth.js                 # AMD Wraith Stealth low-profile CPU cooler
    │   ├── intel-stock-cooler.js                 # Intel Laminar RM1 stock CPU cooler
    │   ├── corsair-rs120-argb.js                 # Corsair RS120 ARGB 120mm PWM fan
    │   └── lian-li-uni-fan-sl-infinity.js        # Lian Li UNI FAN SL-Infinity 120mm ARGB fan (swept blades & infinity mirrors)
    ├── cpu/
    │   ├── amd-ryzen-9000.js                     # AMD Ryzen 9 9950X AM5 processor
    │   ├── amd-ryzen-8000.js                     # AMD Ryzen 7 8700G AM5 processor
    │   ├── qualcomm-snapdragon-8-elite.js        # Qualcomm Snapdragon 8 Elite SoC package
    │   ├── intel-core-i9.js                      # Intel Core i9-14900K LGA1700 processor
    │   ├── intel-core-i7.js                      # Intel Core i7 LGA1700 processor
    │   └── intel-core-lga1200.js                 # Intel Core LGA1200 processor
    ├── Gpu/
    │   ├── pny-rtx-5090.js                       # PNY GeForce RTX 5090 32GB triple-fan GPU
    │   └── nvidia-rtx-4060-ti-fe.js              # NVIDIA GeForce RTX 4060 Ti Founders Edition GPU
    ├── powersupply/
    │   ├── msi-mpg-a1000gs.js                    # MSI MPG A1000GS PCIE5 II 1000W modular PSU
    │   └── thermaltake-smart-500w.js             # Thermaltake Smart 500W 80+ ATX power supply
    ├── RAM-Memory/
    │   ├── trident-z5-royal-ddr5.js              # G.Skill Trident Z5 Royal DDR5 memory module
    │   ├── corsair-vengeance-ddr5.js             # Corsair VENGEANCE RGB DDR5 memory module
    │   ├── kingston-nv3-ssd.js                   # Kingston NV3 500GB PCIe 4.0 NVMe M.2 SSD
    │   ├── samsung-980-pro-ssd.js                # Samsung 980 PRO 2TB PCIe 4.0 NVMe M.2 SSD
    │   └── wd-blue-hdd.js                        # Western Digital WD Blue 1.0TB 3.5" SATA HDD
    └── Misc/
        ├── gaming-desk.js                        # Motorized ergonomic standing desk + surface anchors
        ├── rog-oled-monitor.js                   # ASUS ROG Swift 27" OLED monitor + V-blade tripod stand
        ├── asus-vz249he-monitor.js               # ASUS VZ249HE 24" ultra-slim IPS monitor + halo ring stand
        ├── corsair-k65-keyboard.js               # Corsair K65 Plus Wireless 75% RGB mechanical keyboard
        ├── logitech-g502-mouse.js                # Logitech G502 HERO wired gaming mouse
        ├── logitech-g-pro-x2-mouse.js            # Logitech G PRO X2 wireless superlight gaming mouse
        ├── rear-io-shield.js                     # Rear motherboard I/O port shield plate
        └── apc-bn1350m2-ups.js                   # APC Back-UPS Pro BN1350M2 (1350VA / 810W) UPS
```

---

## Mounting Individual Parts via `PCStudio`

When using `main.js`, wait for `PCStudio.ready()` and call any factory function from `PCStudio.parts`:

```javascript
PCStudio.ready().then(({ parts }) => {
  // Spawn a standalone RTX 5090
  const gpu = parts.gpu();
  gpu.position.set(0, 0.5, 0);
  gpu.setRGB(new THREE.Color('#10b981'), 'solid');
  scene.add(gpu);

  // Spawn a Lian Li UNI FAN SL-Infinity 120
  const fan = parts.lianLiFan({ color: 'white' });
  fan.position.set(0.25, 0.1, 0);
  fan.setRGB(new THREE.Color('#38bdf8'), 'rainbow');
  scene.add(fan);
});
```

### Available Part Factories (`PCStudio.parts`)

| Folder | Key | Window Global | Description | Options |
| :--- | :--- | :--- | :--- | :--- |
| `Mobo/` | `parts.motherboard` / `parts.amdMobo` | `createAM5Motherboard(opts)` | ASRock B650M-HDV/M.2 AM5 motherboard | `{ color: 'black' \| 'white' }` |
| `Mobo/` | `parts.intelMobo` | `createIntelMotherboard(opts)` | Intel LGA1700 4-slot DDR5 motherboard | `{ color: 'black' \| 'white' }` |
| `Mobo/` | `parts.intelDesktopBlueMobo` | `createIntelDesktopBlueMobo(opts)` | Classic blue PCB Intel Micro-ATX board | `{ color: 'black' \| 'white' }` |
| `Mobo/` | `parts.qualcommSomBoard` | `createQualcommSnapdragonSomBoard(opts)` | Qualcomm Snapdragon SOM carrier board | `{ color: 'black' \| 'white' }` |
| `case/` | `parts.pcCase` / `parts.nzxtH9Flow` | `createNZXTH9Flow(opts)` | NZXT H9 Flow dual-chamber mid-tower case | `{ color: 'black' \| 'white' }` |
| `case/` | `parts.fractalNorth` | `createFractalNorth(opts)` | Fractal Design North mid-tower case | `{ color: 'black' \| 'white' }` |
| `cooling/` | `parts.cooler` / `parts.amdCooler` | `createAMDWraithStealth(opts)` | AMD Wraith Stealth CPU air cooler | `{ color: 'black' \| 'white' }` |
| `cooling/` | `parts.intelCooler` | `createIntelStockCooler(opts)` | Intel Laminar RM1 stock air cooler | `{ color: 'black' \| 'white' }` |
| `cooling/` | `parts.fan` / `parts.lianLiFan` | `createLianLiUniFanSlInfinity(opts)` | Lian Li UNI FAN SL-Infinity 120mm ARGB fan | `{ color: 'black' \| 'white' }` |
| `cooling/` | `parts.corsairFan` | `createCorsairRS120ARGB(opts)` | Corsair RS120 ARGB 120mm fan | `{ color: 'black' \| 'white' }` |
| `cpu/` | `parts.cpu` / `parts.amdRyzen9000` | `createAMDRyzen9000(opts)` | AMD Ryzen 9 9950X AM5 processor | `{ model: 'RYZEN 9 9950X' }` |
| `cpu/` | `parts.amdRyzen8000` | `createAMDRyzen8000(opts)` | AMD Ryzen 7 8700G AM5 processor | `{ model: 'RYZEN 7 8700G' }` |
| `cpu/` | `parts.qualcommSnapdragon8Elite` | `createQualcommSnapdragon8Elite(opts)` | Qualcomm Snapdragon 8 Elite SoC | `{ color: 'black' \| 'white' }` |
| `cpu/` | `parts.intelCoreI9` | `createIntelCoreI9(opts)` | Intel Core i9-14900K processor | `{ model: 'CORE i9-14900K' }` |
| `cpu/` | `parts.intelCoreI7` | `createIntelCoreI7(opts)` | Intel Core i7 processor | `{ color: 'black' \| 'white' }` |
| `cpu/` | `parts.intelCoreLga1200` | `createIntelCoreLga1200(opts)` | Intel Core LGA1200 processor | `{ color: 'black' \| 'white' }` |
| `Gpu/` | `parts.gpu` / `parts.rtx5090` | `createPNYRtx5090(opts)` | PNY GeForce RTX 5090 32GB triple-fan GPU | `{ color: 'black' \| 'white' }` |
| `Gpu/` | `parts.rtx4060Ti` | `createNvidiaRtx4060TiFE(opts)` | NVIDIA GeForce RTX 4060 Ti Founders Edition | `{ color: 'black' \| 'white' }` |
| `powersupply/` | `parts.psu` / `parts.msiPsu` | `createMSIMPGA1000GS(opts)` | MSI MPG A1000GS 1000W modular PSU | `{ color: 'black' \| 'white' }` |
| `powersupply/` | `parts.thermaltakePsu` | `createThermaltakeSmart500W(opts)` | Thermaltake Smart 500W ATX PSU | `{ color: 'black' \| 'white' }` |
| `RAM-Memory/` | `parts.ram` / `parts.tridentZ5Ram` | `createTridentZ5RoyalDDR5(opts)` | G.Skill Trident Z5 Royal DDR5 stick | `{ color: 'black' \| 'white' }` |
| `RAM-Memory/` | `parts.corsairRam` | `createCorsairVengeanceDDR5(opts)` | Corsair VENGEANCE RGB DDR5 stick | `{ color: 'black' \| 'white' }` |
| `RAM-Memory/` | `parts.ssd` / `parts.kingstonSsd` | `createKingstonNV3SSD(opts)` | Kingston NV3 PCIe 4.0 M.2 2280 NVMe SSD | `{ capacity: '500GB' }` |
| `RAM-Memory/` | `parts.samsung980ProSsd` | `createSamsung980ProSSD(opts)` | Samsung 980 PRO PCIe 4.0 M.2 2280 SSD | `{ capacity: '2TB' }` |
| `RAM-Memory/` | `parts.hdd` | `createWDBlueHDD(opts)` | Western Digital WD Blue 1.0TB 3.5" HDD | `{ capacity: '1.0TB' }` |
| `Misc/` | `parts.desk` | `createGamingDesk(opts)` | Motorized standing desk (`1.40m × 0.70m`) | `{ color: 'black' \| 'white' }` |
| `Misc/` | `parts.monitor` / `parts.rogMonitor` | `createROGOledMonitor(opts)` | ASUS ROG Swift 27" OLED monitor | `{ color: 'black' \| 'white' }` |
| `Misc/` | `parts.asusMonitor` | `createASUSVZ249HEMonitor(opts)` | ASUS VZ249HE 24" ultra-slim IPS monitor | `{ color: 'black' \| 'white' }` |
| `Misc/` | `parts.keyboard` | `createCorsairK65Keyboard(opts)` | Corsair K65 Plus 75% RGB keyboard | `{ color: 'black' \| 'white' }` |
| `Misc/` | `parts.mouse` / `parts.g502Mouse` | `createLogitechG502Mouse(opts)` | Logitech G502 HERO gaming mouse | `{ color: 'black' \| 'white' }` |
| `Misc/` | `parts.prox2Mouse` | `createLogitechGProX2(opts)` | Logitech G PRO X2 wireless gaming mouse | `{ color: 'black' \| 'white' }` |
| `Misc/` | `parts.ioShield` | `createRearIOShield()` | Rear motherboard I/O port shield plate | — |
| `Misc/` | `parts.ups` | `createAPCBN1350M2UPS(opts)` | APC Back-UPS Pro BN1350M2 UPS | `{ color: 'black' \| 'white' }` |

---

## RGB Lighting & Animation API

### Full Setup (`PCStudio.mountAll` / `PCStudio.createFullSetup`)

* **Sync RGB across all devices** (case strips, case fans, DDR5 RAM, GPU, monitor rear Aura bar / power LED, keyboard per-key wave, mouse LEDs, and UPS LCD backlight):
  ```javascript
  setup.setRGB('#38bdf8', 'solid'); // Solid hex color
  setup.setRGB('#ffffff', 'off');   // Turn off all RGB LEDs & dim UPS LCD
  ```
* **Animate rotors & rainbow wave** inside `requestAnimationFrame`:
  ```javascript
  setup.update(deltaSeconds, 'rainbow'); // Cycles iCUE rainbow + spins all case, GPU, CPU & PSU fans
  ```

### Individual Parts

* **RGB-enabled parts** (`pcCase`, `motherboard`, `monitor`, `keyboard`, `mouse`, `ups`, `fan`, `ram`, `gpu`) expose:
  ```javascript
  part.setRGB(new THREE.Color('#a855f7'), 'solid'); // 'solid' | 'rainbow' | 'off'
  ```
* **Animated parts** (`cooler`, `psu`, `gpu`) expose `.update(dt)`, while fans and GPUs expose `Fan_Rotor` / `gpu.userData.fanRotors` meshes for rotation in your render loop.

---

## Built-In Mount Anchors

Both the **Gaming Desk** and the **PC Cases / Motherboards** include named `THREE.Object3D` anchor nodes so parts snap into exact alignment:

* **Desk Anchors (`gamingDesk.getObjectByName(...)`):**
  * `Anchor_PC_Tower`
  * `Anchor_Monitor`
  * `Anchor_Keyboard`
  * `Anchor_Mouse`
  * `Anchor_Headphones`
* **Case & Motherboard Anchors:**
  * `Anchor_Motherboard`, `Anchor_PSU`, `Anchor_Rear_IO` (inside `pcCase`)
  * `Anchor_CPU_Socket`, `Anchor_RAM_Slots`, `Anchor_M2_Slot`, `Anchor_PCIe_Slot` (inside `motherboard`)
  * `Anchor_UPS_Outlet` (inside `ups`)

---

## Running `index.html` Locally

1. Clone the repository or download the **[v1.0.0 release package](https://github.com/Shyshypika/Pc-Part-Models/releases/tag/v1.0.0)**.
2. Double-click `index.html` to open it directly in Chrome, Edge, Firefox, or Safari (`file://` protocol supported—no local server required).
3. Use the left-hand **PC Part Studio** panel to:
   * Click **Scan Local PCPARTS Folder** to dynamically load any new `.js` part files.
   * Click **🧊 Open STL 3D Print Converter** (`stl.html`) to export any part module as a slicer-ready `.stl` file with raised 3D keycap letters and texture legends.
   * Switch between **Full Studio Build** and **Browse by Folder** single-part inspection.
   * Swap cases, motherboards, CPUs, coolers, case fans (count & airflow direction), GPUs, PSUs, SSDs, monitors, mice, and RAM stick counts (`1x`, `2x`, `4x`).
   * Toggle **Tune / Plug Cables** to interactively connect external cables or click either plug head (PC Rear I/O or Device/UPS Top plug) to nudge `X` / `Y` / `Z` offsets live.
   * Jump between camera presets (`Desk`, `Screen`, `Keyboard`, `Mouse`, `UPS`, `Case`, `Board & RAM`, `GPU`, `Rear I/O & HDD`).

---

## Contributing New Parts

Want to add a new GPU, case, cooler, or peripheral?

1. Place your standalone module inside the appropriate `PCPARTS/<category>/` folder.
2. Expose a `window.create<PartName>(options = {})` factory that returns a `THREE.Group` grounded at `y = 0` (`1 unit = 1 meter`).
3. Optional hooks supported automatically by `index.html`, `stl.html`, and `main.js`:
   * `group.setRGB = (color, mode, rainbowHue) => { ... }` for system-wide RGB sync.
   * `group.update = (dt) => { ... }` for per-frame animations.
   * `group.userData.fanRotors = [...]` for spinning GPU/cooler fan blades.
4. Register the file in `BASELINE_SCRIPTS` (`index.html`) and `PART_FILES` (`main.js`).

---

## Inspiration & Credits

* Inspired by **[BuildCores](https://www.buildcores.com/)** and interactive 3D PC building tools.
* Built with **[Three.js](https://threejs.org/) (`r147`)**.
````[cite: 2]
