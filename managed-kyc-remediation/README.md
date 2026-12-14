# Fibras de luz azul con remolino, loop de 8 s

Réplica del banner *Managed Kyc Remediation* (video original de 8 s, 1302×478, 30 fps reales, 240 cuadros; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3` porque el original es oscuro).

**Cintas de luz azul hechas de fibras finas (como pelo o seda) sobre azul noche:**
- a la **izquierda**, una cinta ancha que baja en diagonal (≈15–45°) hacia abajo a la derecha;
- al **centro-derecha**, una cinta casi vertical (x ≈ 700–800 arriba) que se curva hacia la derecha abajo;
- a la **derecha**, un **remolino** de arcos concéntricos (centro cerca de (1300, 180)): arriba las fibras van hacia la izquierda, a la izquierda del centro bajan, abajo van hacia la derecha;
- entre la cinta izquierda y la central queda un **hueco oscuro** (x ≈ 400–700) con pelos sueltos muy tenues en diagonal;
- todo **ondula despacio**: las fibras se mecen de lado y entre ~1.5 s y ~5.5 s una **bruma de luz llena el hueco** y se retira.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

Un solo shader de pantalla completa, con tres mapas **medidos en el original** (en `data/`, generados por `analisis/extraer-mapas.mjs`):

- **`data/luz.png` — la luz de baja frecuencia.** Promedio RGB por celda de ~8 px (163×60), media de 5 cuadros, una clave cada 1/3 s (24 claves en mosaico 6×4). Da la forma, el color y el ritmo de las cintas y de la bruma. Entre claves se interpola con Catmull-Rom periódico, y se promedia ±18 px a lo largo de la fibra para que no se noten las celdas.
- **`data/flujo.png` — la orientación de las fibras.** Tensor de estructura de G+B por celda de ~25 px (53×20), suavizado (σ = 1.2 celdas), 24 claves. Guarda `(cos 2θ, sin 2θ)`; el sentido de cada dirección se elige girando alrededor del remolino.
- **`data/textura.png` — cuánto se notan las fibras.** Contraste relativo del detalle fino (G+B menos su promedio en 13×13 px, dividido por la luz media sobre el fondo), mismas celdas y claves. Las cintas nítidas tienen fibras marcadas; la bruma del centro, casi ninguna.

Sobre eso, **las fibras son procedurales**: integral de línea (LIC) de un ruido fijo con semilla a lo largo de las líneas de flujo (punto medio, RK2, 64 pasos de ~2.3 px por lado):
- fibras **anchas** (ruido de ~14 px integrado en ±150 px) y **finas** (~4 px, integrado en ±60 px), normalizadas y mezcladas 40/60;
- **vaivén**: el ruido se corre de lado (perpendicular al flujo) con 3 y 4 ciclos por loop y fase que cambia en zonas de ~200 px (`?sway`), como el zigzag de las fibras en las tiras de tiempo del original;
- **pelos sueltos**: picos de un ruido fino (~2.5 px) integrado en ±45 px, sumados con un tono levemente violeta, visibles sobre todo en el hueco oscuro.

Color final: `FONDO + (luz − FONDO) · (1 + fibras · A · gain) + pelos`, con tramado de ±0.5/255 contra bandas.

**Loop:** las claves son periódicas (la 24 es la 0), el ruido es fijo y el vaivén tiene un número entero de ciclos, así que t = 8 s es idéntico a t = 0.

## Mediciones del original

- **Tipo de loop:** no es de ida y vuelta (el cuadro `t` no se parece al `DUR − t`: PSNR 31–37 dB contra 54 dB entre cuadros consecutivos), no tiene cortes, ni fundido a negro, ni cuadros repetidos (la diferencia entre cuadros consecutivos es pareja, ~54 dB, en todo el video). El salto del cuadro 239 al 0 equivale a ~6 cuadros de movimiento (PSNR 46 dB): es un loop casi continuo; la réplica lo cierra sin costura.
- **Fondo:** `rgb(7,11,37)` (p1–p5 del cuadro).
- **Colores:** un solo tono; la luz sube sobre el fondo en la dirección ≈ `(0.01, 0.63, 1)`: p90 `rgb(8,41,87)`, p99 `rgb(9,55,107)`, máximo `rgb(10,68,128)`. Arriba a la izquierda hay un leve tinte violeta (`11,22,54`).
- **Ritmo:** el brillo medio (Y) sube de 36 a 42.7 hacia los 3.5 s y vuelve a 35.6: es la bruma que llena el hueco central entre ~1.5 s y ~5.5 s (máximo a los ~3 s). La curva inferior derecha se corre ~100 px a la derecha entre 2.5 s y 5.5 s.
- **Movimiento de las fibras:** en tiras de tiempo (franja horizontal a y = 240, 5 cuadros/s) las fibras zigzaguean de lado con amplitud de ~20–30 px y período de ~2–2.7 s; no hay deriva constante.

Réplica contra original, a 1302×478:

| t | RGB medio (réplica · original) | p99 (réplica · original) | contraste de fibras A |
|---|---|---|---|
| 0 | 8.2/22.4/55.5 · 8.0/22.5/55.7 | 8,55,109 · 9,55,107 | 0.046 · 0.041 |
| 3 | 7.9/32.3/65.3 · 7.7/32.2/65.3 | 9,63,110 · 9,64,113 | 0.035 · 0.033 |
| 4 | 7.8/32.5/68.5 · 7.7/32.5/68.6 | 8,64,117 · 8,64,119 | — |
| 6 | 8.1/27.7/63.9 · 7.9/27.7/63.7 | 9,63,122 · 8,63,121 | — |

## Cómo usarlo

```bash
cd marketing/managed-kyc-remediation
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png, aclarada: ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para volver a medir los mapas: extraer los cuadros a `out/sel.raw` con el comando que está en la cabecera de `analisis/extraer-mapas.mjs` y correr `node analisis/extraer-mapas.mjs`.

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de la luz sobre el fondo |
| `fibers` | 1 | Contraste de las fibras (0 = solo la luz medida, sin fibras) |
| `gain` | 2.1 | Contraste base de las fibras (se multiplica por el mapa medido) |
| `len` | 150 | Largo de integración de las fibras anchas, en px del cuadro de referencia |
| `width` | 1 | Grosor de las fibras |
| `sway` | 16 | Vaivén lateral de las fibras, en px |
| `hair` | 1 | Pelos sueltos en las zonas oscuras |
| `seed` | 3 | Semilla del ruido de las fibras |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `t` | 0 | Instante inicial |

La duración es fija (8 s), porque los mapas medidos cubren el loop completo.

`out/` y `node_modules/` no se versionan.
