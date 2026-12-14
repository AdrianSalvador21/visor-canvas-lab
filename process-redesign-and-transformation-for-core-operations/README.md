# Red plexus dorada de ida y vuelta, loop de 8 s

Réplica del banner *Process Redesign And Transformation For Core Operations*. El original dura 8 s, mide 1300×478 y va a 30 fps (240 cuadros). Los cuadros de referencia están en `ref/`. Como el original es oscuro, también hay versiones aclaradas `-x3`.

**Una red "plexus" sobre un degradado violeta noche:**
- **Líneas finas** de color naranja dorado, de ~1–2 px. Las tenues tiran a rojizo y las brillantes a amarillo. Algunas están desenfocadas: son más anchas, más suaves y a veces se ven dobles.
- **Nodos amarillos** redondos (σ ≈ 2.6 px, ~7 px de diámetro) donde se juntan las líneas. Algunos están desenfocados y se ven como manchas tenues.
- El **fondo** no es plano. Es más azul arriba a la izquierda `(18,10,35)`, más magenta abajo a la izquierda `(25,9,35)` y más cálido arriba a la derecha `(23,14,34)`.
- **Cada nodo deriva por su cuenta**, a 10–50 px/s y por trayectorias curvas, y las líneas lo siguen. No es un giro rígido de cámara: hay nodos casi quietos junto a otros que recorren más de 100 px en 4 s.
- **Ida y vuelta.** De 0 a 4 s la red avanza y de 4 a 8 s repite el mismo tramo al revés.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

La red **no se inventa**: es un modelo de 230 nodos y 303 aristas **medido en el original**. Los scripts están en `analisis/` y se corren desde `out/`.

1. **Fondo.** Se toma el percentil 30 temporal de cada píxel (cuadros 0–120) y se promedia en una rejilla de 14×6 celdas. El shader la interpola de forma bilineal. El error contra el fondo por píxel es de ~1 nivel, que es el ruido de compresión.
2. **Luz.** Por píxel se calcula `L = ½·(−75·ln(1 − dR/75) − 95·ln(1 − dG/95)/0.6)`, donde `dR` y `dG` son lo que sube cada canal sobre el fondo. Es la inversa de la saturación medida (ver más abajo).
3. **Detección en el cuadro 60.** Busca **segmentos rectos** con crestas del Hessiano, un Hough orientado y extracción iterativa, y alarga cada segmento mientras sigue habiendo evidencia de línea. Busca **nodos** con un DoG (σ 1.2 − 3.5) y descarta las manchas alargadas con un índice de isotropía del Hessiano ≥ 0.4, porque un tramo de línea gruesa no es un nodo.
4. **Grafo.** Los extremos de los segmentos se pegan al nodo más cercano en su prolongación. Los segmentos colineales se fusionan y se parten en los nodos interiores. Los extremos sueltos se convierten en nodos tenues.

   Las líneas que salen del cuadro van a **nodos virtuales fuera de cuadro**. Si dos de esas líneas convergen a menos de 220 px del borde, se fusionan en un solo nodo, como en un plexus real.
5. **Seguimiento.** Cada 5 cuadros, hacia adelante hasta el 120 y hacia atrás hasta el 0, cada nodo se reubica para maximizar la evidencia de sus líneas. Esa evidencia es la cresta menos los costados, menos un umbral, sumada a lo largo de cada línea, más el DoG del punto. Se agrega una penalización suave hacia la posición predicha por su velocidad.
6. **Aristas que faltaban.** Se buscan segmentos en el residuo de los cuadros 0, 120, 90 y 30 y se siguen igual, con el resto de la red fija.
7. **Amplitudes.** En cada cuadro seguido se hace un ajuste de mínimos cuadrados no negativos sobre la luz. Cada arista tiene un perfil gaussiano nítido (σ 0.9 px) y uno borroso (σ 2.2 px), cada uno con una rampa de brillo de un extremo al otro. Cada nodo tiene un punto (σ 2.5 px) y un halo (σ 4.5 px). Con esto, el error rms de la luz baja de 5.5–6.5 a 1.6–1.9.
8. **Tablas.** Las genera `analisis/build.cjs` en `data.js`:
   - posiciones en **13 claves** (cuadros 0, 10, …, 120, cada 1/3 s), interpoladas con Catmull-Rom;
   - amplitudes suavizadas (σ = 8 cuadros) en **7 claves** (cada 2/3 s);
   - se descartan las aristas que nunca pasan de una energía mínima.

**En la composición:**
- Cada arista es un **quad instanciado** que cubre el segmento. El fragment shader calcula exactamente el mismo perfil del ajuste: la distancia al segmento, con la proyección acotada a [0, 1] y las dos gaussianas con su rampa. Los nodos son quads con punto más halo.
- La luz se suma (mezcla aditiva) en un búfer `HalfFloat`. Un pase final la convierte en color con la **saturación medida por canal**:
  - `dR = 75·(1 − e^(−L/75))`
  - `dG = 95·(1 − e^(−0.6·L/95))`
  - `dB = 6·(1 − e^(−0.2·L/6))`

  Se suma sobre el fondo medido, con un tramado de ±0.5/255.
- **Tiempo.** Se usa `s(t) = 4·(acos(k·cos(πt/4)) − acos k)/(π − 2·acos k)` con `k = 0.999`. Es una onda triangular 0 → 4 → 0 s con las esquinas apenas suavizadas. El cuadro del original que se muestra es `30·s`. En `t = DUR` vale `s = 0`, así que el loop cierra exacto.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8 s, 240 cuadros a 30 fps, 1300×478 |
| Tipo de loop | **Ida y vuelta.** El cuadro `n` contra el `240 − n` da una diferencia rms de 0.55–0.68 (escala 325×120 en grises). La mejor coincidencia es en `240 − n` (`239 − n` y `241 − n` dan 0.7–0.8), y entre cuadros consecutivos la diferencia es ≈ 0.57. No hay cortes, no se repiten cuadros (30 fps reales) y no cierra con fundido. |
| Vueltas | La diferencia entre cuadros consecutivos baja a 0.35 → 0.28 → 0.24 en los cuadros 117–121, y a 0.26 entre el 0 y el 1. El original frena unos 3 cuadros en cada vuelta. |
| Fondo | Media `(23.1–23.9, 11.6–11.9, 35.0–35.2)`. Rejilla por celdas: `(17–18, 10.5, 35.5)` arriba a la izquierda, `(24–27, 9.2, 35)` abajo a la izquierda, `(22–25, 13–14, 34)` arriba a la derecha. |
| Color de la luz | Lo que suma sobre el fondo, por brillo (suma de canales): 15–30 → `(+11, +6.5, +2.3)`; 30–60 → `(+21, +14, +4)`; 60–100 → `(+39, +28, +5)`; >100 → `(+57, +46, +6)`. El rojo satura antes que el verde, por eso lo tenue se ve rojizo y lo brillante amarillo. |
| Brillo | G p99 25–27, p99.9 37–43, máximo 64–75. R p99 43–47, p99.9 59–65. |
| Nodos | Perfil radial casi gaussiano, σ ≈ 2.6 px, con pico de L ≈ 80–135 en los nítidos. Unos 50 nodos nítidos visibles por cuadro. |
| Movimiento | Unos 0.51 de diferencia rms por cuadro (sin el ruido de compresión), constante entre las vueltas. Cada nodo va a 10–50 px/s; ejemplos: (822,199) → (669,331) y (508,55) → (541,11) en curva, en 4 s. |

Réplica contra original, a 1300×478 (media RGB, p99 y p99.9 del verde, p99.9 del rojo, PSNR):

| t | Media RGB original · réplica | G p99 | G p99.9 | R p99.9 | PSNR |
|---|---|---|---|---|---|
| 0 | 23.1/11.6/35.0 · 23.6/11.8/35.1 | 25 · 24 | 39 · 38 | 62 · 60 | 42.6 dB |
| 1 | 23.6/11.8/35.1 · 23.7/11.8/35.4 | 26 · 25 | 41 · 39 | 62 · 61 | 43.0 dB |
| 2 | 23.6/11.7/35.0 · 23.8/11.8/35.4 | 27 · 26 | 43 · 43 | 65 · 65 | 42.8 dB |
| 3 | 23.8/11.9/35.2 · 23.9/11.9/35.4 | 27 · 26 | 43 · 40 | 65 · 63 | 42.2 dB |
| 4 | 23.8/11.7/35.2 · 23.7/11.8/35.1 | 25 · 24 | 37 · 35 | 59 · 57 | 43.0 dB |
| 6 | 23.9/11.8/35.2 · 23.8/11.8/35.4 | 27 · 26 | 42 · 43 | 65 · 65 | 42.8 dB |

Como referencia de esa escala de PSNR: dos cuadros del original separados 2 s dan 34.5 dB, y el cuadro `t` contra el `8 − t` del propio original da 45 dB. En los instantes entre claves (0.5, 1.17, 2.5, 3.5, 4.5, 5.5, 7.5 s) la réplica da 41.2–42.4 dB.

## Cómo usarlo

```bash
cd marketing/process-redesign-and-transformation-for-core-operations
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png, aclarada: ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1300x478 --tag -seq --query x3
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×706, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. Un cuadro a 1920×706 tarda bastante menos de 1 s en Chrome headless (SwiftShader).

**Para regenerar las tablas** (desde `out/`, con los scripts de `analisis/` copiados ahí):

```bash
ffmpeg -i "<original>.mp4" -frames:v 121 -f rawvideo -pix_fmt rgb24 rgb.raw
node bg.cjs
node blobs.cjs 60 && node seg.cjs 60 && node ext.cjs 60 && node graph.cjs 60 12
node fittest.cjs 60 && node track.cjs 60
node aug.cjs track-60.json 0 trA.json && node aug.cjs trA.json 120 trB.json
node aug.cjs trB.json 90 trC.json && node aug.cjs trC.json 30 trD.json
node fitall.cjs trD.json && node build.cjs                      # escribe ../data.js
```

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad general (líneas y nodos) |
| `lines` | 1 | Brillo de las líneas |
| `nodes` | 1 | Brillo de los nodos |
| `blur` | 1 | Escala el ancho de la parte desenfocada (líneas σ 2.2 px, halo de nodos σ 4.5 px) |
| `ease` | 0.999 | Suavizado de las vueltas de la ida y vuelta (1 = triángulo exacto) |
| `bg` | 1 | Contraste del degradado de fondo (0 = color medio plano) |
| `dur` | 8 | Duración del loop en segundos (el movimiento se estira o se comprime) |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Alineación fina.** Hay desvíos de 0.5–1.5 px entre líneas y nodos. El seguimiento es cada 5 cuadros, se suaviza y se interpola cada 10. En la resta contra el original quedan bordes finos de "relieve" a lo largo de muchas líneas. A simple vista no se notan, pero son el límite del PSNR (~42 dB).
- **Líneas que faltan o sobran.** Algunas líneas tenues del original no se detectaron, sobre todo cerca de los bordes y donde varias se cruzan casi paralelas. Unas pocas aristas agregadas desde el residuo pueden seguir el nodo equivocado durante unos cuadros, aunque su amplitud medida es baja.
- **Nodos fuera de cuadro.** Su posición es la que mejor explica las líneas que entran. Cuando un nodo virtual tiene una sola línea, su distancia al borde queda indeterminada y la línea puede girar algo distinto del original.
- **Nodos tenues desenfocados.** Algunos (p. ej. el de (595, 42) a t = 1 s) quedan algo más débiles que en el original.
- **Picos de brillo.** El p99.9 del verde queda 1–3 niveles por debajo del original en t = 0, 3 y 4. Las amplitudes están suavizadas en el tiempo y se aplica una ganancia de calibración de 1.1.
- **Textura.** El original tiene manchas de bloques de compresión en el fondo (se ven en la vista `x3`) y una bruma muy tenue de líneas desenfocadas que no entra en el modelo. La réplica es limpia.
- **Tamaño de la tabla.** `data.js` pesa ~63 KB, porque cada arista y cada nodo están medidos. No es un generador procedural con semilla: otra semilla no daría otra red.
