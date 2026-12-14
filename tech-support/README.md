# Estelas de luz azul, loop de 8 s (ida y vuelta)

Réplica del banner *Tech Support* (video original de 8 s, **1284×390**, 30 fps, 240 cuadros; más apaisado que los demás; los cuadros de referencia están en `ref/`).

Son **estelas horizontales de luz azul** sobre azul noche:
- arriba, un **haz combado** de fibras finas (y ≈ 25–130, con las puntas más arriba que el centro) con un destello blanco-lavanda que cruza a la derecha y se apaga;
- al medio, una **estela ancha y desenfocada** (y ≈ 190) que avanza despacio a la derecha, con fibras finas a su izquierda y líneas tenues casi fijas (y ≈ 240 y 270);
- abajo, un **haz arqueado** (y ≈ 330–390, puntas más abajo) cuya luz corre **a la izquierda**, con su propio destello.

Las curvas parecen una distorsión de cojín: las de arriba se comban hacia el centro y las de abajo se arquean. Las líneas casi no se mueven en vertical: lo que corre es la luz a lo largo de ellas.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js) con 64 fibras. Cada fibra es una curva `y = y0 + sl·(x − 642) + cv·u²` (u = −1…1 de borde a borde), con un corte gaussiano (fino, 0.9–1.6 px, o ancho, 5–30 px para las estelas desenfocadas).
- **Tramo encendido** por fibra: un gaussiano a lo largo de x, con centro `cx + vx·p` y medio largo distinto delante y detrás (estela). Algunas fibras llevan un **destello** (núcleo blanco-lavanda) en el centro del tramo.
- **9 haces a mano**, medidos en `ref/ref-0…4.png` (posición, comba, velocidad y momento de encendido), más **22 fibras tenues de relleno** al azar con semilla (`mulberry32`).
- **Color:** la luz se suma y pasa por una curva que satura el azul en ~136, como el original (sus estelas se aplanan en B ≈ 130–138). El destello suma rojo y verde hasta ≈ (57, 67, 136). Fondo medido `rgb(9, 13, 44)` y tramado de ±0.5/255.
- **Ida y vuelta, como el original:** el estado depende de `p = 4 − |T − 4|` (de 0 a 4 s y de vuelta). En t = 0 y t = 8, `p = 0`: cierra sin costura por construcción.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8.0 s, 240 cuadros, 1284×390, 30 fps (con un cuadro repetido cada 5: viene de 25 fps). |
| Ida y vuelta | Sí. El cuadro f es casi idéntico al 238 − f (PSNR 41–44 dB en todo el recorrido, contra ~22 dB entre cuadros lejanos). El giro, en el cuadro 119 (t ≈ 3.97 s), es seco, sin frenada. El cuadro 239 vs el 0: 47 dB. |
| Fondo | `rgb(9, 13, 44)` (el color más frecuente, 41 % de los píxeles). |
| Estelas | R y G casi no suben (9–16); B sube hasta ~135 y se satura. Destellos: hasta (59, 69, 134). |
| Brillo por segundo (media B · p90 · p99) | t=0: 65.7 · 119 · 133 · t=1: 67.3 · 122 · 135 · t=2: 61.7 · 103 · 131 · t=3: 57.4 · 92 · 131 · t=4: 56.4 · 86 · 127. La vuelta lo repite al revés. |
| Movimiento (tiras x–t y y–t) | En vertical las líneas son casi fijas. La luz corre en x: el destello de arriba va de x ≈ 450 (t = 0) a 680 (0.5 s) y 950 (1 s), ~500 px/s, y se apaga hacia t ≈ 2; la estela ancha del medio avanza ~125 px/s (x ≈ 500 → 1000 de t = 0 a 4); el haz de abajo corre a la izquierda, ~330 px/s (brilla a la derecha en t = 0–1, al centro en t = 2 y a la izquierda en t = 3–3.5). |
| Ritmo | La ida empieza llena (haz de arriba con destello) y se va vaciando: en t = 4 queda lo más tenue (p99 de luma 21 contra 42–56 al inicio). |

Réplica en los mismos instantes (media B · p90 · p99): t=0: 66.8 · 110 · 131 · t=1: 68.5 · 113 · 133 · t=2: 60.8 · 98 · 131 · t=3: 60.4 · 97 · 130 · t=4: 58.8 · 90 · 128.

## Cómo usarlo

```bash
cd marketing/tech-support
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1284x390 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando se pida: `npm run render` (1920×584, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. `node_modules/` se copió de `../hex-grid`. El original está en `../original/Banner Tech Support.mp4`.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `play` | — | Anima en vivo con `requestAnimationFrame` |
| `t` | 0 | Instante inicial (s) |
| `dur` | 8 | Duración del loop (s); la ida dura la mitad |
| `seed` | 7 | Semilla de las fibras de relleno y de las variaciones de cada fibra |
| `dim` | 1 | Intensidad de las estelas |
| `fill` | 1 | Cantidad de fibras tenues de relleno (1 = 22) |
| `speed` | 1 | Velocidad de la luz a lo largo de las fibras |
| `hot` | 1 | Intensidad de los destellos |

## Diferencias que siguen abiertas

- **Los haces son una aproximación a mano**, no un calco: la posición, comba y velocidad de cada haz siguen al original, pero las fibras individuales no coinciden una a una. El haz de arriba del original, en t = 0, se ve como dos arcos claros separados; en la réplica es un solo haz ancho.
- **Comba más uniforme:** en el original cada fibra tiene su propia curva (algunas casi rectas, otras inclinadas); en la réplica, las fibras de un haz comparten la comba.
- **Brillo:** la media coincide (±3) y el p99 queda 1–3 por debajo; el p90 queda ~8 por debajo al inicio (t = 0–1), donde el original tiene más área saturada. En t = 3–4 la réplica queda apenas más clara (+3 de media).
- **Destellos:** el original tiene algo más de área blanca en t = 1 (p99 de luma 56 contra 50).
- El original tiene un cuadro repetido cada 5 (25 fps llevados a 30); la réplica es fluida a 30 fps.
