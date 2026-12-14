# Cerebro de partículas, loop de 14 s

Composición basada en `ref/ref-a.png` (esfera, fondo y circuitos) con un cerebro anatómico de partículas inspirado en la lámpara de `ref/` (circunvoluciones como líneas grabadas). Dura exactamente 14.000 s y es un loop sin costura: todo depende de `t = segundos / 14` con funciones periódicas, y el cerebro da una vuelta completa (360°) por loop.

La misma página sirve para dos usos: **en vivo en un canvas** (`composition.html?play`, loop infinito) y para **exportar el video** (`render.mjs`).

Mismo enfoque que `wedding-test-template/marketing/launch-video`: una composición HTML con `window.seek(t)`, render cuadro por cuadro con Chrome headless (puppeteer-core) y salida por ffmpeg.

## Cómo se ajustó a la referencia

Todo se posiciona en el sistema de coordenadas del cuadro de referencia: **1917×701 px (≈2.73:1)**. Así el video sale con la misma proporción ultra-ancha (por defecto 1920×704).

| Elemento | De dónde sale |
|---|---|
| Fondo `rgb(9,12,35)` y leve elevación dentro de la esfera | Medidos por región en la captura |
| Esfera: centro (960, 349), radio 413 | Ajuste de círculo por mínimos cuadrados sobre el borde (`ref/sphere.mjs`) |
| Brillo del borde según el ángulo | Perfil de 120 muestras medido en la captura (`ref/rim.mjs` → `data/rim.json`) |
| Bruma alrededor del cerebro | Perfil radial medido |
| Cerebro anatómico | `brain.js`: superficie implícita (SDF) con lóbulos frontal, parietal, occipital y temporal, cisura de Silvio, cisura longitudinal, cerebelo con folias y la cavidad inferior entre temporal y cerebelo. Las circunvoluciones son curvas de nivel de un campo de pliegues (líneas paralelas a cada surco). `gen-brain.mjs` lo precalcula a `data/brain.bin` (~233 k partículas, 2.8 MB) para que la página cargue al instante |
| **Circuitos (53 rutas)** | **Extraídos de la captura**: máscara de color → crestas → tramos horizontales y a ±45° → esquinas exactas → rutas continuas (`ref/vectorize.mjs`, `ref/link.mjs` → `data/circuits.json`) |
| Terminales (8 puntos) | Identificados en la captura (`ref/pads.mjs`) |
| Brillo de cada ruta en t=0 | El de esa misma ruta en la captura; después se enciende y apaga con armónicos periódicos |

`node ref/compare.mjs out/still-cmp-0.png` compara un cuadro renderizado a 1917×701 contra la referencia, región por región (fondo, esfera, halo, cerebro y brillo de cada ruta). Valores actuales en t=0:

| Región | Referencia (R,G,B medio) | Render |
|---|---|---|
| Fondo exterior | 9,11,36 | 9,12,35 |
| Esfera (sin cerebro) | 11,13,52 | 11,13,52 |
| Halo del cerebro | 19,18,75 | 18,19,73 |
| Cerebro | 31,29,104 | 29,27,102 |
| Circuitos (brillo medio por ruta) | 38.4 | 40.3 (correlación por ruta 0.90) |

La tabla de arriba corresponde a la versión anterior del cerebro (cáscara hueca); el cerebro anatómico actual cambia la región "Cerebro", pero el fondo, la esfera y los circuitos siguen igual.

## Animación

- **Cerebro:** vuelta completa de 360° en Y cada 14 s. En t=0 se ve de perfil, con el frente a la izquierda. La cara que mira hacia atrás se atenúa (oclusión aproximada) y la silueta tiene un borde luminoso, para que se lea como volumen sólido.
- **Circuitos:** cada ruta se enciende y apaga suavemente, con fases propias. Un pulso con cabeza brillante y estela (más un resplandor ancho) recorre cada ruta de afuera hacia adentro; al llegar a un terminal, el punto destella.
- **Polvo:** deriva circular y titileo, ambos periódicos.

## Cómo usarlo

Requisitos: Node 18+, Google Chrome y `ffmpeg` en el PATH. Si Chrome no está en `C:/Program Files/Google/Chrome/Application/chrome.exe`, define `CHROME_PATH`.

```bash
cd marketing/brain-loop
npm install

npm run preview        # http://localhost:4173/composition.html?play
npm run stills         # cuadros de control -> out/stills.png
npm run gen-brain      # regenera data/brain.bin si cambias brain.js (~45 s)
npm run render         # 1920x704, 30 fps, 420 cuadros -> out/brain-loop.mp4
npm run render:60      # 60 fps
npm run loopcheck      # PSNR entre t=0, el último cuadro y t=7
npm run finalize       # versión web (mp4 + webm), póster y vista previa de 3 vueltas

node render.mjs --stills 0 --size 1917x701 --tag -cmp && node ref/compare.mjs out/still-cmp-0.png   # medir contra la referencia
```

Parámetros de ajuste (URL o `render.mjs --query "..."`): `dur` (duración del loop, 14 por defecto), `yaw0`/`tilt` (pose), `bscale` (tamaño del cerebro), `gline`/`gfill`/`gcer`/`gspark` (brillo de líneas, relleno, cerebelo y motas), `back`/`rim` (oclusión y borde), `lk` (brillo de los circuitos), `blur`/`knee` (suavizado de partículas).

## Usarlo en vivo en una página

Sirve la carpeta por HTTP y embebe `composition.html?play` (por ejemplo en un `<iframe>`). Necesita `data/` (circuits.json, rim.json, brain.bin) y Three.js (`node_modules/three/build/three.module.js`, o cambia el import map a un CDN). Son ~233 k partículas: va fluido en escritorio; para móviles conviene usar el video o generar un `brain.bin` más ligero (`buildBrain({ nLines: 80000, ... })`).

`out/`, `node_modules/` y `_old/` no se versionan.
