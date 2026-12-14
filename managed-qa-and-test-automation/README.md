# Ola de partículas con humo, loop de 8 s

Réplica del banner *Managed Qa And Test Automation* (video original de 8 s, 1302×478, 30 fps reales, 240 cuadros; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3` porque el original es oscuro).

**Una "ola de partículas" sobre un degradado azul petróleo → violeta:**
- una **cinta ancha de líneas punteadas** (≈ 20–22 líneas, puntos de ~2 px muy juntos) que cruza el cuadro desde abajo a la izquierda hacia arriba a la derecha;
- la cinta **se tuerce**: donde queda de canto se ve como un solo trazo brillante, y a los lados se abre en **abanico**; hacia el final se **pliega** (un grupo de líneas sube y sale por arriba, el otro dobla hacia la derecha);
- **profundidad de campo**: la punta cercana (abajo a la izquierda) es una banda suave y desenfocada, la lejana (arriba a la derecha) se achica y se apaga;
- **humo cian** difuso arriba a la izquierda (dos mechones que se mueven lento) y **motas** sueltas alrededor de la cinta;
- la segunda toma de la cinta entra desde abajo a la derecha como una **franja tibia muy desenfocada** (≈ 5–6 s) y termina de enfocarse en la posición de `t = 0`.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **La cinta es una superficie en px de pantalla**, descrita por 7 **estaciones** a lo largo (de la punta cercana a la lejana, varias fuera de cuadro). Cada estación guarda el corte transversal (borde A, punto de pliegue M y borde B: una Bézier cuadrática; sin M el corte es recto), el desenfoque de cada borde y el brillo.
- **Tablas medidas a mano** (`KEYS` en `composition.html`): las estaciones se midieron sobre los cuadros del original, aclarados y con una rejilla de 100 px, cada 1 s (y cada 0.5 s donde el movimiento es más rápido), superponiendo la réplica en rojo sobre el original (`?ov`) para corregirlas. Se interpolan con Catmull-Rom en el tiempo y a lo largo de la cinta; cada línea es un spline por su corte en las estaciones.
- **Puntos:** se reparten por longitud de arco de la línea central (cada 3.5 px, más separados cuanto más desenfocados, es decir, más cerca) y todas las líneas usan los mismos parámetros con un desfase escalonado: los puntos quedan en rejilla como las partículas del original, y la cinta de canto se ve punteada.
- **Desenfoque:** cada punto es un sprite gaussiano (quad instanciado) con `σ = √(0.7² + 0.2·b²)` y su energía conservada; además se atenúa con `1 / (1 + (b/6)²)`, porque en el original lo desenfocado es bastante más tenue de lo que daría solo conservar la energía.
- **Humo:** dos cintas finas de 5 líneas (`SMOKE1`, `SMOKE2`) con el mismo sistema, mucho más desenfocadas y en cian (`Δ ≈ 61,61,91` sobre el fondo).
- **Motas:** 260 puntitos (6 % algo desenfocados) concentrados alrededor de la cinta; cada uno vive hasta 8 s dentro de su ciclo y se enciende y apaga con un seno.
- **Luz aditiva** en un búfer de coma flotante y un pase final que la comprime sobre el fondo: `BG + MAXC·(1 − e^(−L/MAXC))`, con `MAXC ≈ 0.30` (los puntos más brillantes del original llegan a ~+85 sobre el fondo), más tramado de ±0.5/255.
- **Loop:** dos tomas de la misma cinta, en `s = t` y `s = t − 8` (y `s = t + 8` al principio), se suman con un **fundido de igual potencia**: la entrante sube de `s = −4.5` a `s = 1.2` y la saliente baja a la vez. En `t = DUR` el cuadro es idéntico a `t = 0`.

## Mediciones del original

- **Tipo de loop:** no es de ida y vuelta (el cuadro `t` contra `DUR − t` da 28–30 dB, contra ~40 dB entre cuadros consecutivos), no tiene cortes ni cuadros repetidos (30 fps reales: ningún par consecutivo es igual) y no cierra con fundido a negro: el último cuadro contra el primero da 45 dB, como dos cuadros consecutivos. Es un **fundido cruzado largo** entre ~4.3 s y ~1.5 s de la vuelta siguiente: la media sube de 21.7 a 24.0 (G) entre 4.3 y 6.3 s y vuelve a bajar, en 6–8 s se ven a la vez el abanico que se va y la cinta que llega, y en 0–1 s todavía queda el abanico tenue que sale.
- **Ritmo:** 0–2 s la cinta de canto sube y su mitad derecha se abre; 2–3 s la torsión se corre hacia abajo a la izquierda; 3–5 s se abre el abanico hacia arriba (lo más lento del loop, ~4 s); 5–6.5 s se pliega y entra la franja tibia desenfocada abajo a la derecha (lo más rápido: PSNR entre cuadros consecutivos 32.7 dB, contra 48 a los 4 s); 6.5–8 s la segunda toma se enfoca en su posición inicial mientras el abanico se apaga.
- **Fondo:** degradado diagonal, ajuste cuadrático por canal del percentil 15 temporal (error rms < 1/255): `rgb(6,25,44)` arriba a la izquierda, `rgb(13,17,37)` al centro, `rgb(28,15,34)` abajo a la derecha.
- **Colores:** puntos enfocados con un pico de `rgb(90,102,124)` a la izquierda y `rgb(66,65,82)` a la derecha (la luz que suman es casi neutra, ≈ +70 sobre el fondo); humo `rgb(69,85,135)` en su pico; franja desenfocada que entra `rgb(50,43,55)` (luz tibia, ≈ +30,27,20).
- **Movimiento:** la torsión de la cinta pasa de (625,368) a los 0 s a (700,197) a los 2 s (≈ 95 px/s hacia arriba a la derecha); el mechón de humo de arriba deriva hacia la derecha a ~70 px/s (x ≈ 300 → 600 entre 0 y 5 s).

Réplica contra original, a 1302×478 (RGB medio, p99 y p99.9 del verde):

| t | RGB medio (original · réplica) | p99 G | p99.9 G |
|---|---|---|---|
| 0 | 16.2/22.1/42.0 · 16.6/22.4/42.5 | 58 · 65 | 82 · 83 |
| 2 | 15.4/21.2/41.6 · 16.3/22.1/42.2 | 65 · 76 | 80 · 91 |
| 4 | 15.3/21.0/41.2 · 15.6/21.5/41.6 | 58 · 59 | 74 · 69 |
| 5 | 16.9/22.3/42.1 · 16.2/22.1/42.1 | 65 · 64 | 85 · 79 |
| 6 | 17.7/23.2/43.1 · 16.8/22.6/42.4 | 70 · 62 | 91 · 77 |
| 7 | 17.6/23.3/43.1 · 17.0/22.8/42.8 | 52 · 62 | 64 · 70 |

## Cómo usarlo

```bash
cd marketing/managed-qa-and-test-automation
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png, aclarada: ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq --query x3
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. Un cuadro a 1920×704 tarda bastante menos de 1 s en Chrome headless (SwiftShader).

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad general (cinta, humo y motas) |
| `dots` | 1 | Brillo de la cinta |
| `smoke` | 1 | Brillo del humo |
| `dust` | 1 | Cantidad de motas (260) |
| `blur` | 1 | Cuánto se desenfoca la profundidad (0 = todo nítido) |
| `lines` | 22 | Líneas de la cinta |
| `fade` | -4.5,1.2 | Ventana del fundido entre tomas, en s de la toma entrante |
| `dur` | 8 | Duración del loop en segundos (las tablas están medidas para 8) |
| `seed` | 5 | Semilla del azar (brillo de cada línea, motas) |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `ov` | — | Solo la luz, en rojo sobre negro, para superponerla al original |
| `only` | — | `a`: solo la toma saliente; `b`: solo la entrante |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Forma exacta de la cinta.** Las estaciones se midieron cada 1 s (cada 0.5 s en algunos tramos) y se interpolan: en los instantes intermedios la torsión y el abanico pueden quedar desplazados 10–30 px respecto del original, y el pliegue de 5.5–7 s es más suave (el original tiene un doblez más marcado, con un borde brillante).
- **El humo** es más fino y más regular que en el original: allí son mechones voluminosos con bordes deshilachados y bruma alrededor; aquí son cintas desenfocadas de 5 líneas.
- **La cinta de canto** (1–3 s) queda algo más brillante que en el original (p99 76 contra 65 a los 2 s), y el abanico de 5–6 s algo menos (p99.9 77–79 contra 85–91).
- **La franja tibia que entra** (5–6.5 s) está, en lugar y color, pero el original tiene además una bruma diagonal rayada abajo a la derecha que aquí es apenas visible.
- **El abanico tenue que sale en 0–1.5 s** es de líneas casi rectas; en el original esas líneas forman curvas en U.
- **Textura de los puntos:** en el original los puntos de cada línea varían más de brillo (destellos); aquí son parejos por línea.
