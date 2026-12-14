# Caleidoscopio de estelas de luz, loop de 5.567 s

Réplica del banner *Global Delivery Models: Onshore, Nearshore, Offshore, And Hybrid*. El video original dura **5.567 s**: 1298×478, 30 fps, 167 cuadros. Los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3`.

Sobre un fondo azul muy oscuro, **estelas de luz azul** (como lluvia luminosa o cometas) **caen hacia la línea horizontal central**: arriba bajan y abajo suben. Todo es un **caleidoscopio**: una sola "fuente" de estelas se refleja en espejo.

- **En x**, alrededor del centro (x = 648.5): la mitad derecha es la izquierda reflejada, píxel por píxel.
- **En y**, alrededor del centro (y = 238.5) y **también alrededor de y = 50** (y de y = 427 abajo).

En la fuente, cada estela entra por la línea y = 50, baja a velocidad constante hasta el centro y desaparece ahí. Por los espejos, una estela parece "nacer" en y = 50 y crecer hacia arriba y hacia abajo a la vez. En las dos líneas de espejo se forman rombos, donde una cabeza se junta con su reflejo. Entre 0 y 1.5 s, una columna central casi blanca (lavanda) con halo rojizo domina el cuadro.

Así es el original, y así lo hace la réplica:
- **No es un loop de ida y vuelta.** El cuadro `t` y el `5.567 − t` son distintos (diferencia media 5.7–7.1 niveles, contra ≈ 1.5–2.5 entre cuadros consecutivos).
- **No cierra con fundido.** El brillo medio oscila entre 15 y 19.6 (luma) sin llegar a negro.
- **Ya era un loop.** El paso del cuadro 166 al 0 es igual que entre cuadros consecutivos.
- **Repite cuadros.** Muestra solo **3 cuadros distintos de cada 5**, en grupos [0,1] [2,3] [4,5] [6] [7,8] [9,10] [11]…: son 100 cuadros distintos, ≈ 18 por segundo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

Todo se dibuja por píxel en un **shader de pantalla completa**. Las coordenadas son px del cuadro de referencia; el cuadro se escala por altura y se centra.

- **Caleidoscopio:**
  - `xs = 648.5 − |x − 648.5|`;
  - `ys = 238.5 − |y − 238.5|`, y si `ys < 50`, entonces `ys = 100 − ys`.

  La fuente es la franja `xs ∈ [0, 648.5]`, `ys ∈ [50, 238.5]`.
- **Estela:** brillo `A · lat(xs − x) · long(ys − cabeza)`, donde:
  - `lat`: perfil gaussiano de ancho `σ`;
  - `long`: delante de la cabeza, caída gaussiana `exp(−(d/hf)²)`; detrás, cola `(1 − |d|/L)^1.5`.

  Los brillos se suman en la escala del original, `P = r + g + b − 52`.
- **Paleta medida (LUT de 62 entradas, P → rgb):** se mide promediando el color de todos los píxeles del original con el mismo P. Va del fondo `(7, 9, 36)` al azul `(10, 40, 112)` con P ≈ 110 y a `(12, 58, 130)` con P ≈ 150, y con P ≈ 240 satura en lavanda casi blanco `(75, 85, 133)`. La LUT es plana arriba, así que la réplica satura igual que el original.
- **Franja rojiza:** junto a la columna blanca y en una línea tenue sobre el eje central (t ≈ 3 s), el original sube el rojo y baja el azul en la misma medida, como una aberración cromática. Se modela igual que las estelas: 32 "estelas rojas" que suman `+E` al rojo y `−E` al azul.
- **Datos medidos:** las **371 estelas** y las 32 rojas (x, σ, v, momento, A, L, hf) se midieron en el original, sin azar.
  - **Detección por "cinta":** para cada columna y cada velocidad se promedia el cuadrante a lo largo de `y − v·t`. Una estela a esa velocidad deja un pico quieto.
  - **Ajuste:** por mínimos cuadrados contra los 100 cuadros distintos, con búsqueda por coordenadas y brillo en forma cerrada.
  - **Estelas que faltaban:** se buscaron en el residuo, en dos rondas.
  - **Saturación:** un reajuste final con error recortado en P ≈ 238, para las estelas que llegan al blanco.

  El error cuadrático medio por píxel (escala P, 0–240) bajó de 23.9, con la detección sola, a 8.2. Los scripts están en `analisis/` (pasos 1–8, se corren desde `out/`).
- **Tiempo:**
  - Con `step = 1` (por defecto), cada instante usa el primer cuadro de su grupo de repetidos, como el original: 18 cuadros distintos por segundo. Con `step = 0` el movimiento es continuo.
  - La cabeza de cada estela está en `140 + v·(t − tc)`, módulo una cinta de largo `v·DUR`. En t = DUR todo vuelve a su lugar y el loop cierra sin costura.
  - En cada cuadro, JavaScript manda al shader solo las estelas visibles (≈ 85–105 de 371) en una textura de datos.
- **Colores:** se usan tal cual, sin gestión de color, más un tramado de ±0.5/255.

Los datos medidos están embebidos en `composition.html`, entre `// @@DATOS@@` y `// @@FIN DATOS@@`. Los escribe `analisis/inyectar.mjs`.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 5.567 s, 167 cuadros a 30 fps, 1298×478. 100 cuadros distintos (3 de cada 5) |
| Fondo | `rgb(7, 9, 36)`: moda del cuadro; p50 de luma ≈ 10.5–11.8 |
| Estelas | azul `(8, 20, 68)` → `(10, 40, 109)` → `(23, 60, 129)`; núcleo saturado lavanda `(72–76, 84, 131–133)` |
| Franja rojiza | hasta +27 de rojo y −29 de azul a ±20–30 px de la columna blanca (t ≈ 0–1 s); línea central de ≈ 15 px con rojo ≈ 14–17 y azul ≈ 43 (t ≈ 2.8–3.3 s) |
| Espejos | x = 648.5 (pares x ↔ 1297 − x); y = 238.5 (y ↔ 477 − y); y = 50 (y ↔ 100 − y). Error de simetría ≈ 0.3–0.5 niveles, igual al ruido |
| Dirección | en la fuente, siempre hacia el centro: arriba bajan, abajo suben; ningún desplazamiento lateral (dx = 0) |
| Velocidad | p10 220, p50 276, p90 366 px/s; cruzan los 189 px de la fuente en ≈ 0.5–0.85 s |
| Forma | σ lateral p50 4.2 px (2.5–7.5); cola L p50 94 px (22–277); caída delante de la cabeza hf ≈ 8–32 px |
| Ritmo | estelas brillantes (A > 60) que entran por y = 50, por segundo: 33, 34, 29, 16, 29, 15. Columna central blanca entre 0 y 1.5 s; tramo más tranquilo y oscuro entre 3.3 y 4.3 s (luma media 15); nuevo racimo en el centro hacia 5 s |
| Brillo del cuadro | media rgb ≈ `(7–9.5, 11–16.5, 42–53)`; luma p99 45–81 |

Réplica a 1298×478 en t = 0…5 s, contra el original en el mismo instante:

| t | Media rgb original → réplica | p99 de luma original → réplica | PSNR |
|---|---|---|---|
| 0 | (8.4, 14.4, 47.3) → (8.4, 14.5, 49.2) | 70.6 → 68.1 | 33.5 dB |
| 1 | (9.5, 16.5, 50.4) → (9.7, 16.0, 50.3) | 81.1 → 85.7 | 37.6 dB |
| 2 | (7.2, 14.4, 52.7) → (7.7, 15.1, 52.3) | 51.6 → 51.6 | 35.9 dB |
| 3 | (7.3, 12.9, 46.3) → (7.4, 12.9, 46.3) | 50.1 → 47.9 | 37.4 dB |
| 4 | (7.1, 11.3, 41.6) → (7.0, 11.4, 42.3) | 44.8 → 42.8 | 38.0 dB |
| 5 | (7.2, 14.0, 50.9) → (7.3, 13.8, 49.4) | 48.5 → 41.3 | 35.1 dB |

## Cómo usarlo

```bash
cd marketing/global-delivery-models-onshore-nearshore-offshore-and-hybrid
npm install            # o copiar node_modules de ../hex-grid
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png: un cuadro por segundo, t = 0…5)
node render.mjs --stills 0,1,2,3,4,5 --size 1298x478 --tag -seq
node render.mjs --loopcheck
```

`--loopcheck` da `PSNR t=0 vs t=5.567: inf` (idénticos). Entre el último cuadro y el primero da 37.0 dB, y entre dos cuadros consecutivos cualesquiera, ≈ 31.5 dB.

Para exportar el video, cuando esté afinado: `npm run render` (1920×708, 30 fps, 167 cuadros) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Brillo de las estelas (multiplica P antes de la paleta) |
| `step` | 1 | 1 = 18 cuadros distintos por segundo, como el original; 0 = movimiento continuo |
| `width` | 1 | Ancho lateral de las estelas |
| `red` | 1 | Franja rojiza de aberración cromática (0 = sin ella) |
| `x3` | — | Vista aclarada, como `ref/*-x3.png` |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Columna blanca (t ≈ 0–1.5 s):** en la réplica el núcleo lavanda es algo más angosto (≈ 30 px contra ≈ 40–45). Su halo rojizo tiene el borde más marcado y menos difuso que en el original.
- **t ≈ 5 s:** las estelas del racimo central quedan un poco más suaves y algo menos brillantes (p99 de luma 41 contra 48.5). En el original se ven más "escalonadas" y con un toque más cian.
- **Estelas tenues:** las más débiles (P < ~15) del original no se detectaron todas. Quedan algunas zonas de fondo levemente más limpias.
- **Forma única:** todas las estelas comparten la misma forma (cola `(1 − d/L)^1.5`), con largo y ancho propios. En el original algunas tienen colas con mesetas o dos cabezas cercanas, que la réplica arma con dos estelas.
- **Cuadros repetidos y loop:** 167 cuadros a 3/5 dan 100.2 cuadros distintos. Como en el original, en el cierre del loop el grupo [166] pasa al [0, 1], y ese salto es apenas distinto del ritmo regular.
