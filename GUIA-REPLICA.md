# Guía para replicar un banner (proceso común)

Cada banner es una réplica **muy fiel** de un video original, hecha en **Three.js sobre un solo canvas**. Esta guía junta las convenciones y lo aprendido en los banners ya hechos (`light-flow`, `hud-loop`, `data-tunnel`, `hex-grid`, `ai-tunnel`, `brain-loop`). Úsalos como referencia de código: `hex-grid` y `ai-tunnel` son los más limpios (shader de pantalla completa); `hud-loop` y `data-tunnel` usan geometría y posproceso.

Los originales están en `~/Downloads/Videos Stratis/` (`Banner <Título>.mp4`, casi todos de 8 s y ~1302×478).

## 1. Estructura de la carpeta

`marketing/<id>/`, donde `<id>` es el `id` del banner en `marketing/banners.json`.

| Archivo | Qué es |
|---|---|
| `composition.html` | La réplica (Three.js) |
| `serve.mjs`, `render.mjs`, `finalize.mjs`, `.gitignore` | Copiados de `../hex-grid/`, ajustando nombres de salida, tamaño por defecto y escala de la hoja de cuadros |
| `package.json` | Copiado de `../hex-grid/` con `name` y `description` propios |
| `node_modules/` | **Copiado** de `../hex-grid/node_modules` (`cp -r`), sin `npm install` |
| `ref/` | Cuadros del original: `ref-sheet.png` (1 cuadro por segundo, tile 3×3) y cuadros sueltos `ref-<t>.png` de los momentos clave; si el original es muy oscuro, también versiones aclaradas `-x3` |
| `README.md` | En español, mismo estilo que `../hex-grid/README.md`: qué es, cómo está hecho, mediciones, cómo usarlo, tabla de parámetros |

**Tamaño por defecto del render:** 1920 de ancho y la altura par más cercana a la proporción del original (1302×478 → 1920×704). En `render.mjs` también se ajusta el `scale=960:<alto/2>` de la hoja de cuadros.

**Solo se toca la propia carpeta.** No se edita `banners.json`, `index.html`, `serve.mjs` de `marketing/` ni otros proyectos.

## 2. Contrato de `composition.html` (igual en todos)

- `import * as THREE from 'three'` con import map a `./node_modules/three/build/three.module.js`.
- `THREE.ColorManagement.enabled = false` y `renderer.outputColorSpace = THREE.LinearSRGBColorSpace`: los colores medidos se usan tal cual. Sin esto, un fondo `#070923` sale negro.
- Coordenadas en **px del cuadro de referencia** (el tamaño del original). El cuadro **se escala por altura y se centra**; en pantallas más angostas se recortan los lados.
- `renderer.setPixelRatio(Q.has('play') ? Math.min(2, devicePixelRatio) : 1)` y `preserveDrawingBuffer: !Q.has('play')`.
- Expone `window.seek(sec)`, `window.DUR` y `window.stats` (un objeto pequeño). `?play` anima con `requestAnimationFrame`; `?t=` fija el instante inicial.
- **Determinista:** todo depende del tiempo y de un azar con semilla (`mulberry32`), nunca de `Math.random()` ni del reloj.
- **Loop sin costura:** el cuadro en t = DUR debe ser idéntico al de t = 0.
  - Movimientos periódicos con un número entero de ciclos por loop.
  - Eventos con inicio y vida propios, con tiempo local `mod DUR`.
  - Desplazamientos que avanzan un período exacto del patrón (ver `hex-grid`).
  - Zoom infinito mezclando dos escalas consecutivas (ver `ai-tunnel`).
- `DUR` = duración del original (8 s; algunos duran 5.6 s), salvo que el movimiento lo impida.
- Parámetros por URL (`?dim`, `?seed`, `?density`, …) para afinar sin tocar código, documentados en el comentario de cabecera y en el README.

## 3. Medir el original antes de escribir código

Con ffmpeg y node. **No usar `drawtext`**: falla porque falta fontconfig. Los archivos de análisis van en `marketing/<id>/out/` (no se versiona).

- **Datos:** `ffprobe` para duración y tamaño.
- **Hojas de cuadros:**
  - `fps=1,scale=650:-1,tile=3x3` para el recorrido completo;
  - `fps=4` o `fps=5` en ventanas de 2 s para ver el movimiento.
- **Aclarar si es oscuro:** `format=rgb24,lutrgb=r='min(255,val*3)':g='min(255,val*3)':b='min(255,(val-30)*2.5+30)'`.
- **Paleta:** extraer un cuadro como `rawvideo rgb24` y, con node, sacar la media, los percentiles (p5, p50, p99), el máximo, los colores dominantes por tono y el color exacto del fondo.
- **Movimiento:**
  - *Tiras de tiempo:* recortar una franja (`crop`) y ponerla en `tile=Nx1` cada 0.2 s, para ver hacia dónde y a qué velocidad se mueve algo (px/s).
  - *Tablas de brillo en el tiempo:* por bandas (radiales, verticales u horizontales) para ver ondas, ritmos y momentos de encendido. Así se midió la onda de luz de `ai-tunnel`.
  - La correlación de perfiles falla con patrones periódicos.
- **Ritmo:** qué pasa en cada segundo del original (cuándo se llena, cuándo se vacía, oleadas, ciclos). La réplica debe seguir ese ritmo.

## 4. Fidelidad: qué tiene que coincidir

Composición y encuadre, tipos de elementos, densidad, **colores medidos**, **dirección, velocidad y ritmo del movimiento**, profundidad (capas, desenfoque, paralaje) y brillo general (media y p99 parecidos a los del original).

Preferencias ya expresadas por el usuario:
- **Fidelidad ante todo.** Cuando la réplica se aleja, se rehace el modelo; no se maquilla.
- Los contornos y líneas finas **no deben ser más brillantes ni más notables** que en el original.
- **No al "vidrio templado":** nada de desenfoque, bruma o resplandor excesivos que dejen todo lechoso.
- **No demasiado opaco.** Si el original es muy oscuro, se iguala su brillo (o apenas más vivo), sin quedarse por debajo.
- **No se exporta mp4:** no correr `npm run render` ni `npm run finalize`. Solo cuadros sueltos (`--stills`) y `--loopcheck`.

## 5. Técnica y trampas conocidas

- **Patrones** (rejillas, anillos, ondas, partículas densas): un shader de pantalla completa es exacto y rápido (ver `hex-grid`, `ai-tunnel`).
- **Elementos discretos** (paneles, textos, íconos): geometría o texturas en canvas 2D dibujadas una sola vez.
- **En canvas 2D, nunca `shadowBlur` ni `ctx.filter = 'blur()'`:** en Chrome headless (SwiftShader) tardan minutos. El desenfoque y el resplandor salen de dibujar a baja resolución y dejar que la GPU escale con filtrado lineal, o de un desenfoque en shader o posproceso.
- **Texto:** canvas 2D con fuentes de sistema (`Bahnschrift`, `Segoe UI`).
- **Mezcla aditiva** para luces. Fondo medido exacto (`rgb(r,g,b)`) más tramado de ±0.5/255 contra bandas.
- **Ediciones con script** (node con reemplazo de texto exacto): si un fragmento aparece dos veces, `split/join` reemplaza ambos. Y nunca agregar un comentario `//` en medio de una línea con más código después.

## 6. Verificación (obligatoria, varias vueltas)

1. `node render.mjs --stills 0,1,2,3,4,5,6,7 --size <ancho>x<alto del original> --tag -seq` genera `out/stills-seq.png`.
2. Ponerla encima de la hoja del original:

   ```
   ffmpeg -i out/stills-seq.png -i ref/ref-sheet.png -filter_complex "[0]scale=1300:-1[a];[1]scale=1300:-1[b];[a][b]vstack" out/cmp-seq.png
   ```

   Mirarla. Si el original es oscuro, usar las versiones aclaradas de ambos.
3. Corregir y repetir **al menos 3 vueltas**, hasta que cada segundo se parezca en composición, colores, densidad y momento del movimiento.
4. Comparar el brillo medio y el p99 de un cuadro de la réplica contra el mismo instante del original.
5. `node render.mjs --loopcheck` debe dar `PSNR t=0 vs t=DUR … inf`.
6. Sin errores de página. `render.mjs` los imprime como `page error:` o `console:`. Un 404 de favicon no importa.

Si un render de cuadros tarda más de ~2 minutos, algo está mal (casi siempre `shadowBlur`/`filter` o geometría enorme).

## 7. Entrega

Un README en español y un resumen final con:
- qué se replicó;
- las mediciones (fondo, colores, velocidades, ritmo);
- los parámetros;
- el resultado del loopcheck;
- **las diferencias que siguen abiertas, dichas con honestidad**.
