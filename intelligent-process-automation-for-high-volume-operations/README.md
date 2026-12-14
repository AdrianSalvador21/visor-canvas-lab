# Superficie de partículas, loop de 8 s

Réplica del banner *Intelligent Process Automation For High-Volume Operations* (video original de 8 s, 1282×476, 30 fps; los cuadros de referencia están en `ref/`).

Es una **superficie de partículas azules que ondula**: una rejilla de puntos (256 columnas que se alejan hacia el fondo, ~7 px entre columnas y ~2.2 px entre puntos de una columna; ~82 000 puntos) apoyada sobre un campo de alturas y vista en perspectiva desde arriba. Donde la superficie queda de canto respecto a la cámara los puntos se amontonan y aparecen los **pliegues brillantes**; en las zonas planas solo se ve la trama tenue de puntos. Arriba asoma el borde lejano de la superficie contra el fondo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Lo que se midió en el original

- **Fondo:** `rgb(5, 8, 28)` (el color más frecuente del cuadro; ~24 % de los píxeles exactos y casi todo el resto a ±2).
- **Puntos:** rgb − fondo en proporción ≈ 0.075 : 0.30 : 1 (azul). Los más brillantes llegan a `rgb(11, 35, 123)`.
- **Brillo (cuadro 0):** media rgb (5.2, 9.0, 30.8); azul p50 29, p90 36, p99 60, máximo 123.
- **No repite cuadros** (30 fps efectivos) y **no es ida y vuelta** (el cuadro t no se parece al 8 − t).
- **Estructura temporal (lo más importante):** el video no es una animación continua de 8 s. Comparando cada cuadro contra todos los demás:
  - el cuadro f (f ≥ ~60) es casi idéntico al f + 89: hay una **animación fuente M de 151 cuadros (5.033 s) que es periódica** (M(151) = M(0));
  - el video muestra M(t) hasta ~3.2 s; entre 3.1 y 5.5 s hay un **cruce con caída de brillo** hacia M(t − 89/30), que sigue hasta el final. Así t = 8 s cae en M(5.033) = M(0) y el loop cierra (en el original con un pequeño salto: la diferencia 239→0 es el doble de la normal);
  - los pesos del cruce se midieron por regresión cuadro a cuadro, `video(f) ≈ a·M(f) + b·M(f − 89)`: a = 1 → 0.81 (f = 100) → 0.5 (110) → 0.23 (120) → 0.07 (130) → 0; b = 0 (105) → 0.2 (120) → 0.44 (130) → 0.67 (140) → 0.85 (150) → 1 (~165). A los 4 s el brillo medio cae a ~40 % (se nota en el original como un "parpadeo" oscuro).
- **Movimiento:** en tiras temporales por columna (`out/mslice.png`), los pliegues suben y bajan como senoides con **una vuelta por loop fuente (5.033 s)**, con amplitudes de hasta ~130 px y fases distintas según x (la ondulación avanza de un lado a otro).

## Cómo está hecho

- **Campo de alturas** en una malla B-spline cúbica de 22×13 celdas sobre x ∈ [−2, 2], z ∈ [−0.3, 1.75]:
  `h(x, z, τ) = S + Cc·cos(ωτ) + Ds·sin(ωτ)`, con ω = 2π/5.033 s. Cada punto da exactamente una vuelta por loop fuente, así que M es periódico por construcción.
- **Ajuste** (`analisis/fit2.cjs`): la cámara se fijó (50° hacia abajo, fov vertical 0.35 rad, a 3 unidades del punto mirado) y los coeficientes S, Cc, Ds se ajustaron por descenso por coordenadas, de malla gruesa a fina, contra 12–15 cuadros de M reducidos a 320×119, comparando la raíz de la densidad de puntos desenfocada contra el azul del original (con ganancia y desplazamiento por mínimos cuadrados). Antes se probó una suma de ondas viajeras con cámara libre (`analisis/fit.cjs`, `analisis/model.cjs`), que no logró parecerse.
- **Render** (Three.js): los puntos (`THREE.Points`, ~82 000) se suman con mezcla aditiva en un buffer flotante, uno por cada estado de M que se ve en ese instante (dos durante el cruce). Un pase final desenfoca 3×3 (el original es suave), aplica la **curva de brillo medida** y pinta fondo + color de los puntos.
- **Curva de brillo** (`analisis/lut.cjs`): igualación de histograma entre la densidad de la réplica (`?raw`) y el azul del original en t = 0, 1, 2, 3 s; queda como una tabla de 33 valores en `composition.html` (bloque `@@LUT@@`).
- **Loop:** `seek(t)` dibuja M(t) con peso a(t) y M(t − 89/30) con peso b(t); en t = 8, a = 0 y b = 1 con M(5.033) = M(0), idéntico a t = 0.

## Cómo usarlo

```bash
cd marketing/intelligent-process-automation-for-high-volume-operations
npm install            # o copiar node_modules de ../hex-grid
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1282x476 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×712, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

Para rehacer el análisis: `out/full.raw` (el video en rgb24) y `out/M.raw` (la animación fuente) se generan con ffmpeg y `analisis/mslice.cjs`; el ajuste con `analisis/fit2.cjs`, se copia a la composición con `analisis/patch-comp.cjs` y la curva de brillo con `analisis/lut.cjs`.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Brillo de los puntos (menos de 1 = más apagado) |
| `density` | 1 | Columnas y puntos por columna (1.5 = rejilla más densa) |
| `size` | 1 | Tamaño del punto |
| `rowpx` | 2.2 | Separación (px) entre puntos de una misma columna |
| `zfar` | 1.75 | Recorta la superficie en z (acerca el borde lejano) |
| `fade` | 1 | 0 = sin el cruce de los 4 s: muestra solo M, loop de 5.033 s |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `raw` | — | Muestra la densidad cruda (para recalcular la curva de brillo) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Verificación

- 6 vueltas de comparación (`out/cmp-seq*.png`: réplica arriba, original abajo, aclarados ×3).
- Brillo (azul, réplica / original): t = 0 s p50 28 / 29, p90 38 / 36, p99 56 / 60, media rgb (5.2, 9.0, 31.2) / (5.2, 9.0, 30.8); t = 4 s (cruce) p99 37 / 39; t = 6 s p99 59 / 58.
- `node render.mjs --loopcheck`: `PSNR t=0 vs t=8.000 … inf`.

## Diferencias abiertas

- **Forma de los pliegues:** el ajuste reproduce el acantilado diagonal que baja al valle de abajo a la derecha, la cresta de arriba a la izquierda y el ritmo de subida y bajada (una vuelta cada 5.033 s), pero no el pliegue intermedio (la curva que cruza a media altura por la derecha) ni la silueta del borde lejano contra el fondo arriba. El ajuste por descenso queda en un mínimo local; se probaron otras cámaras (45°, 55°, fov 0.30/0.40) y un borde lejano más cercano (`zfar`), sin mejora.
- **Textura:** en el original las columnas se leen como hebras verticales continuas y los pliegues tienen grano; en la réplica los pliegues son más lisos y algo más finos.
- **Cruce de los 4 s:** se reproduce con los pesos medidos, pero como el modelo no es exacto, la mezcla de los dos estados se ve como dos superficies tenues superpuestas en lugar del cuadro casi apagado del original.
