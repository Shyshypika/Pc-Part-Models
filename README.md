# Pc-Part-Models — 3D PC & Gaming Studio Builder (Three.js)

A modular, zero-build **3D PC & Gaming Desk Studio** built with **Three.js (`r147`)**, inspired by **BuildCores**. Every hardware component and desk peripheral is procedurally generated as a standalone JavaScript module inside `PCPARTS/`—meaning zero external `.glb`/`.gltf` model downloads, lightweight instant loading, and full real-time customization.

Load everything into any Three.js scene via a single **jsDelivr** `<script>` tag, download the `PCPARTS/` folder directly for offline/local builds, or run `index.html` straight from `file://` without a bundler or dev server.

> **Work in Progress / Roadmap:** I'm not done adding parts yet! More GPUs, motherboards, cases, coolers, and peripherals are actively planned and will continue to be added to `PCPARTS/` over time.

---

## Quick Start (One-Line jsDelivr CDN Setup)

Include `main.js` from jsDelivr in any HTML file. It automatically loads **Three.js `r147`** (`OrbitControls` + `RoomEnvironment`), fetches every part module inside `PCPARTS/`, and exposes the `PCStudio` API.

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
  <script src="[https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@main/main.js](https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@main/main.js)"></script>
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

    // 2. Mount the entire desk, PC tower, monitor, keyboard, and mouse in one line:
    let setup;
    PCStudio.mountAll(scene, {
      color: 'black',       // 'black' or 'white'
      desk: true,           // false = spawn PC tower alone at y = 0
      peripherals: true,    // ASUS ROG OLED monitor, Corsair K65 keyboard, Logitech mouse
      cables: true,         // rear-chamber sleeved PSU cables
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

> **Tip for GitHub Releases:** Replace `@main` in `https://cdn.jsdelivr.net/gh/Shyshypika/Pc-Part-Models@main/main.js` with a release tag (e.g., `@v1.0.0`) so updates publish immediately without CDN cache delays.

---

## Option 2: Download the Repository & Use `PCPARTS/` Locally

Prefer hosting the files yourself or only need a couple of parts without using the CDN?

1. Click **Code → Download ZIP** on GitHub (or `git clone https://github.com/Shyshypika/Pc-Part-Models.git`).
2. Copy the **`PCPARTS/`** folder into your own project directory.
3. Link Three.js `r147` and whichever part `.js` scripts you want directly in your HTML:

```html
<script src="[https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js](https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js)"></script>
<script src="./PCPARTS/pny-rtx-5090.js"></script>
<script src="./PCPARTS/corsair-k65-keyboard.js"></script>

<script>
  const gpu = window.createPNYRtx5090();
  scene.add(gpu);

  const keyboard = window.createCorsairK65Keyboard({ color: 'white' });
  scene.add(keyboard);
</script>
```

---

## Key Features & Technical Details

* **100% Procedural Geometry:** Every component—from heatsinks, PCB traces, and fan blades to keycaps, braided cables, and tempered glass panels—is built purely with Three.js primitives and procedural canvas textures. No external 3D asset files or CORS issues on `file://`.
* **True-to-Scale Dimensions:** Modeled in real-world meters (`1 unit = 1 meter`) so parts fit accurately inside cases and on desks.
* **Unified RGB Sync & Live Animations:** Supports real-time color switching (`'rainbow'`, `'solid'`, `'off'`), matte black/white colorway variants, spinning case/GPU/CPU/PSU fan rotors, and rear-chamber routed modular PSU cables.
* **Snap-Fit Mount Anchors:** Built-in `THREE.Object3D` anchor nodes on the desk, case, and motherboard align components automatically.

---

## Repository Structure

```text
├── index.html                        # Full interactive studio showcase UI
├── main.js                           # All-in-one jsDelivr & local loader + PCStudio API
├── README.md                         # Documentation
└── PCPARTS/
    ├── gaming-desk.js                # Motorized ergonomic standing desk + surface anchors
    ├── rog-oled-monitor.js           # ASUS ROG Swift 27" OLED monitor + V-blade tripod stand
    ├── corsair-k65-keyboard.js       # Corsair K65 Plus Wireless 75% RGB mechanical keyboard
    ├── logitech-g502-mouse.js        # Logitech G502 HERO wired gaming mouse
    ├── mouse.js                      # Logitech G PRO X2 SUPERSTRIKE wireless mouse
    ├── nzxt-h9-flow.js               # NZXT H9 Flow dual-chamber tempered glass case
    ├── am5-motherboard.js            # ASRock B650M-HDV/M.2 Micro-ATX AM5 motherboard
    ├── amd-ryzen-8000.js             # AMD Ryzen 7 8700G AM5 processor
    ├── amd-wraith-stealth.js         # AMD Wraith Stealth low-profile CPU cooler
    ├── kingston-nv3-ssd.js           # Kingston NV3 500GB PCIe 4.0 NVMe M.2 SSD
    ├── corsair-vengeance-ddr5.js     # Corsair VENGEANCE RGB 32GB DDR5 memory module
    ├── corsair-rs120-argb.js         # Corsair RS120 ARGB 120mm PWM fan
    ├── pny-rtx-5090.js               # PNY GeForce RTX 5090 32GB triple-fan GPU
    ├── msi-mpg-a1000gs.js            # MSI MPG A1000GS PCIE5 II 1000W modular PSU
    └── rear-io-shield.js             # Rear motherboard I/O shield plate
```

---

## Mounting Individual Parts via `PCStudio`

If you load `main.js` and only want specific hardware pieces in your own Three.js scene, wait for `PCStudio.ready()` and call any factory function from `PCStudio.parts`:

```javascript
PCStudio.ready().then(({ parts }) => {
  // Spawn a standalone RTX 5090
  const gpu = parts.gpu();
  gpu.position.set(0, 0.5, 0);
  gpu.setRGB(new THREE.Color('#10b981'), 'solid');
  scene.add(gpu);

  // Spawn a white Corsair K65 Plus 75% keyboard
  const keyboard = parts.keyboard({ color: 'white' });
  keyboard.position.set(0, 0, 0.25);
  scene.add(keyboard);
});
```

### Available Part Factories (`PCStudio.parts`)

| Key | Window Global | Description | Options |
| :--- | :--- | :--- | :--- |
| `parts.desk` | `createGamingDesk(opts)` | Motorized standing desk (`1.40m × 0.70m`, `y = 0.74m`) | `{ color: 'black' \| 'white' }` |
| `parts.monitor` | `createROGOledMonitor(opts)` | ASUS ROG Swift 27" OLED monitor | `{ color: 'black' \| 'white' }` |
| `parts.keyboard` | `createCorsairK65Keyboard(opts)` | Corsair K65 Plus 75% RGB mechanical keyboard | `{ color: 'black' \| 'white' }` |
| `parts.mouse` | `createProX2Mouse(opts)` / `createLogitechG502Mouse(opts)` | Logitech gaming mouse | `{ color: 'black' \| 'white' }` |
| `parts.pcCase` | `createNZXTH9Flow(opts)` | NZXT H9 Flow dual-chamber mid-tower case | `{ color: 'black' \| 'white' }` |
| `parts.motherboard` | `createAM5Motherboard()` | ASRock B650M-HDV/M.2 AM5 motherboard | — |
| `parts.cpu` | `createAMDRyzen8000(opts)` | AMD Ryzen 8000 series processor | `{ model: 'RYZEN 7 8700G' }` |
| `parts.cooler` | `createAMDWraithStealth()` | AMD Wraith Stealth CPU air cooler | — |
| `parts.ssd` | `createKingstonNV3SSD(opts)` | Kingston NV3 PCIe 4.0 M.2 2280 NVMe SSD | `{ capacity: '500GB' }` |
| `parts.ram` | `createCorsairVengeanceDDR5(opts)` | Corsair VENGEANCE RGB DDR5 stick | `{ color: 'black' \| 'white' }` |
| `parts.fan` | `createCorsairRS120ARGB(opts)` | Corsair RS120 ARGB 120mm fan | `{ color: 'black' \| 'white' }` |
| `parts.gpu` | `createPNYRtx5090()` | PNY GeForce RTX 5090 32GB triple-fan GPU | — |
| `parts.psu` | `createMSIMPGA1000GS()` | MSI MPG A1000GS 1000W modular power supply | — |
| `parts.ioShield` | `createRearIOShield()` | Rear motherboard I/O port shield | — |

---

## RGB Lighting & Animation API

### Full Setup (`PCStudio.mountAll` / `PCStudio.createFullSetup`)

* **Sync RGB across all devices** (case strips, 7× RS120 fans, DDR5 RAM, RTX 5090, monitor rear Aura bar, keyboard per-key wave, and mouse LEDs):
  ```javascript
  setup.setRGB('#38bdf8', 'solid'); // Solid hex color
  setup.setRGB('#ffffff', 'off');   // Turn off all RGB LEDs
  ```
* **Animate rotors & rainbow wave** inside `requestAnimationFrame`:
  ```javascript
  setup.update(deltaSeconds, 'rainbow'); // Cycles iCUE rainbow + spins all case, GPU, CPU & PSU fans
  ```

### Individual Parts

* **RGB-enabled parts** (`pcCase`, `monitor`, `keyboard`, `mouse`, `fan`, `ram`, `gpu`) expose:
  ```javascript
  part.setRGB(new THREE.Color('#a855f7'), 'solid'); // 'solid' | 'rainbow' | 'off'
  ```
* **Animated parts** (`cooler`, `psu`) expose `.update(dt)`, while fans and GPUs expose `Fan_Rotor` / `gpu.userData.fanRotors` meshes for rotation in your render loop.

---

## Built-In Mount Anchors

Both the **Gaming Desk** and the **NZXT H9 Flow Case** include named `THREE.Object3D` anchor nodes so parts snap into exact alignment:

* **Desk Anchors (`gamingDesk.getObjectByName(...)`):**
  * `Anchor_PC_Tower`
  * `Anchor_Monitor`
  * `Anchor_Keyboard`
  * `Anchor_Mouse`
  * `Anchor_Headphones`
* **Case & Motherboard Anchors:**
  * `Anchor_Motherboard` (inside `pcCase`)
  * `Anchor_CPU_Socket`, `Anchor_RAM_Slots`, `Anchor_M2_Slot`, `Anchor_PCIe_Slot` (inside `motherboard`)

---

## Running `index.html` Locally

1. Clone or download the repository.
2. Double-click `index.html` to open it directly in Chrome, Edge, or Firefox (`file://` protocol supported—no local server required).
3. Use the left-hand **PC Part Studio** panel to switch between **Matte Black** and **Matte White** builds, sync RGB lighting, toggle individual components, or jump between camera presets (`Desk`, `Screen`, `Keyboard`, `Mouse`, `Case`, `Board & RAM`, `RTX 5090`, `Rear Chamber`).

---

## Inspiration & Credits

* Inspired by **[BuildCores](https://www.buildcores.com/)** and interactive 3D PC building tools.
* Built with **[Three.js](https://threejs.org/) (`r147`)**.
