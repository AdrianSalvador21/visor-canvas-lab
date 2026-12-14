# Cruz de luz desenfocada, loop de 8 s (ida y vuelta)

Réplica del banner *IT Architecture Assessment Methodology* (video original de 8 s, 1302×478, 30 fps reales; los cuadros de referencia están en `ref/`).

Es una **cruz de haces de luz muy desenfocada** sobre azul marino:
- un **haz vertical** al centro (x ≈ 530–790, centro ≈ 658), algo más ancho arriba y abajo, con un núcleo cian y bordes con un tinte magenta;
- un **haz horizontal** (y ≈ 200–280) que cruza todo el ancho; el cruce es lo más claro, azul lavanda;
- a los lados, **carriles de estelas horizontales** (azul, cian verdoso, granate y violeta) que corren hacia afuera desde el haz vertical y titilan, en filas claras (y ≈ 60, 240 y 415) separadas por franjas oscuras (y ≈ 110 y 365).

Todo está tan desenfocado que no se ve ningún trazo nítido: se percibe como un tejido de manchas alargadas que se rehace todo el tiempo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Campo nítido en un shader** (Three.js), dibujado a 1/3 de resolución en una textura que cubre el cuadro más un margen (para pantallas anchas y para el desenfoque):
  - tres capas de carriles de estelas (alto 32, 42 y 25 px). Cada carril tiene su velocidad (135–435 px/s), largo de celda (120–270 px), trazos de 55–100 % de la celda, color al azar y titileo propio;
  - estelas verticales dentro del haz vertical (carriles de 15 px, 125–375 px/s), que se alejan del haz horizontal;
  - cuerpo y núcleo del haz vertical, bordes magenta tenues, haz horizontal y el cruce;
  - fondo marino más oscuro arriba y abajo.
- **Dos capas con desenfoque distinto**, a lo largo de sus estelas (gauss separable de 49 muestras): la capa horizontal con σ = 22 × 14 px y el haz vertical con σ = 16 × 30 px. Se suman en la pasada final, que la GPU escala con filtrado lineal.
- **Loop de ida y vuelta, como el original.** El "tiempo de movimiento" `s` va de 0 a 4 en t = 0…4 y vuelve de 4 a 0 en t = 4…8, con una curva `s'(u) = 1 + 0.14·cos(πu)`: algo más lento cerca del giro de t = 4, como en el original. En t = 0 y t = 8, `s = 0`: cierra sin costura.
- **Pulso de brillo** medido en el original: `1 + 0.04·cos(2π(s − 0.6)/3)`, con máximos en s ≈ 0.6 y 3.6 y un mínimo en s ≈ 2.
- **Determinista:** todo depende de `s` y de una semilla (hash en el shader); el tramado de ±0.5/255 evita bandas.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8.0 s, 240 cuadros, 1302×478. No repite cuadros: 30 fps efectivos. No cierra con fundido. |
| Ida y vuelta | Sí. El cuadro n es casi idéntico al 239 − n (PSNR 45–46 dB, contra ~39 dB entre dos cuadros consecutivos). El giro está en el cuadro 119 (t ≈ 4 s): 118 vs 120 da 52 dB. El cuadro 0 vs el 239 da 46 dB. |
| Fondo / brillo | Media (24, 42, 93). B p5/p50/p99 ≈ 46/91/148. Lo más oscuro (5, 10, 36), lo más claro (65, 88, 153). Lo granate más saturado (30–44, 15–31, 46–70). |
| Perfil vertical (B medio en los lados) | 43 arriba → 68 (y ≈ 60) → 63 (y ≈ 100) → 131 (y ≈ 240) → 64 (y ≈ 365) → 79 (y ≈ 415) → 50 abajo |
| Perfil horizontal (B medio, sin el haz horizontal) | 76 (x = 420) → 106 (540) → 131 (620) → 128 (700) → 95 (780) → 81 (860) |
| Movimiento | Es un tejido que se rehace, no una traslación limpia: la correlación entre cuadros consecutivos es baja. Las estelas corren hacia afuera del haz vertical en la ida y hacia adentro en la vuelta. RMS entre cuadros separados k/30 s (luma, 326×120): k = 1: 1.8 · 2: 3.2 · 4: 5.7 · 8: 8.2 · 15: 9.1 · 30: 9.0. |
| Ritmo (B medio cada 0.25 s, de 0 a 4 s) | 92.7 94.2 97.5 97.3 95.0 91.5 91.6 89.9 89.4 91.2 93.1 95.0 96.4 97.6 98.2 97.6 96.2; la vuelta lo repite al revés. Cerca del giro, la diferencia entre cuadros cae ~25 %. |

Réplica en los mismos puntos:
- **Brillo:** media ≈ (25–26, 42–44, 89–95); B p5/p50/p99 ≈ 47/89/155–165.
- **RMS por lag:** 1.7 · 3.3 · 6.1 · 9.4 · 9.8 · 10.0.
- **Ritmo:** 93.0 95.1 95.9 94.8 92.6 91.6 90.1 89.7 89.3 90.2 92.3 93.0 94.0 96.9 97.2 95.4 95.0.

## Cómo usarlo

```bash
cd marketing/it-architecture-assessment-methodology
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png; aclarada con ?x3 contra ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seqx3 --query x3
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. `node_modules/` se copió de `../hex-grid`.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido respecto del azul medio (menos de 1 = más plano) |
| `blur` | 1 | Escala de todo el desenfoque (menos de 1 = estelas más nítidas) |
| `speed` | 1 | Velocidad de las estelas |
| `density` | 1 | Cantidad de estelas (menos de 1 = más huecos oscuros) |
| `pulse` | 1 | Pulso de brillo global (0 = sin pulso) |
| `seed` | 7 | Semilla del azar (otra distribución de estelas) |
| `x3` | — | Vista aclarada ×3, para comparar con `ref/ref-sheet-x3.png` |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo con `requestAnimationFrame` |

## Diferencias que siguen abiertas

- **Estelas una por una:** el original es un video real muy desenfocado. Sus manchas tienen formas irregulares, un poco onduladas y curvas cerca del haz vertical. Las de la réplica son trazos rectangulares en carriles, desenfocados. El conjunto se parece, pero no cada mancha.
- **Dirección del movimiento:** el desenfoque impide medirla con certeza (el flujo por bloques es ambiguo). Se eligió "hacia afuera en la ida" por los indicios del flujo con pasa-altos. La velocidad se ajustó para igualar la curva de decorrelación, no un desplazamiento seguido.
- **Detalle fino:** la réplica tiene algo más de contraste vertical (textura a 20 px: 14–15 contra 12) y el p99 queda un poco alto (≈ 160 contra 148).
- **Tono:** el granate del original es más oscuro y más disperso. En la réplica aparecen a veces manchas rosadas o cian algo más vivas.
- **Haz horizontal:** en el original es un poco más continuo y lavanda.
- **Haz vertical:** sus líneas internas, apenas visibles en el original, son aquí una textura vertical genérica.
