# Pc-Part-Models — 3D PC & Gaming Studio Builder (Three.js)

[![Three.js](https://img.shields.io/badge/Three.js-r147-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/Shyshypika/Pc-Part-Models/badge)](https://www.jsdelivr.com/package/gh/Shyshypika/Pc-Part-Models)
[![3D Print Ready](https://img.shields.io/badge/Export-Binary%20.STL%20%7C%203D%20Relief%20Legends-0284c7)](#3d-printing--stl-converter-stlhtml)
[![Zero Build](https://img.shields.io/badge/Build-Zero--Bundler%20%7C%20Vanilla%20JS-10b981)](#quick-start-one-line-jsdelivr-cdn-setup)
[![100% Open Source](https://img.shields.io/badge/Open_Source-100%25-10b981?logo=opensourceinitiative&logoColor=white)](https://github.com/Shyshypika/Pc-Part-Models)

A modular, zero-build **3D PC & Gaming Desk Studio** built with **Three.js (`r147`)**, inspired by **BuildCores**. Every hardware component, storage drive, UPS unit, and desk peripheral is procedurally generated as a standalone JavaScript module inside `PCPARTS/`—meaning zero external `.glb`/`.gltf` model downloads, lightweight instant loading, full real-time customization, and direct **Binary `.stl` export for 3D printing** (complete with raised 3D keycap letters and texture legends).

Load everything into any Three.js scene via a single **jsDelivr** `<script>` tag, scan your local `PCPARTS/` folder directly in the browser, export slicer-ready `.stl` files via `stl.html`, or open `index.html` straight from `file://` without a bundler or dev server.

> **Work in Progress / Roadmap:** More GPUs, motherboards, cases, coolers, and peripherals are actively planned and will continue to be added to `PCPARTS/` over time.

---

## Table of Contents

- [Quick Start (One-Line jsDelivr CDN Setup)](#quick-start-one-line-jsdelivr-cdn-setup)
- [Local / Self-Hosted Usage (`PCPARTS/`)](#local--self-hosted-usage-pcparts)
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
