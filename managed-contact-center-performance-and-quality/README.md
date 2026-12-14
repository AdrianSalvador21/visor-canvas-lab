# Red plexus con profundidad de campo, loop de 8 s

Réplica del banner *Managed Contact Center Performance And Quality* (video original de 8 s, 1302×478, 30 fps reales, 240 cuadros; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3` porque el original es muy oscuro).

**Una red "plexus" azul cian sobre azul noche, vista con profundidad de campo:**
- **nodos** (discos nítidos de ~7 px) unidos por **líneas finas** de ~1 px; cada nodo tiene un abanico de 4 a 8 líneas;
- la red es un **volumen**: lo que está en el plano enfocado se ve nítido, lo de adelante y atrás se vuelve **bokeh** suave (manchas de 10 a 40 px) y las líneas que van hacia esos nodos se desenfocan a lo largo;
- **dos masas**: una a la izquierda (x ≈ 100–600, sobre todo en la mitad de arriba, con algo abajo a la izquierda) y otra a la derecha (x ≈ 850–1250, de arriba abajo, con una mancha brillante abajo a la derecha). El centro (x ≈ 620–850) queda casi vacío, para el texto;
- **cada nodo deriva** a su propia velocidad y dirección (mediana ≈ 14 px/s), sobre un **giro lento de conjunto**: la masa izquierda baja y la derecha sube;
- sin oleadas, sin cortes ni fundido a negro: el brillo medio es constante los 8 s.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Nodos detectados en el original.** Un detector de discos en 5 escalas (radio 3.5, 6, 10, 15 y 22 px; exige que el disco sea parejo en 16 direcciones, para no confundir una línea con un nodo) sobre el cuadro 0 encuentra 103 nodos y manchas redondas. De cada uno se guarda posición, escala, brillo y, si se pudo seguir hasta el cuadro 12, su velocidad (62 de 103). Están en la tabla `NODES` de `composition.html`.
- **El resto se siembra** con un mapa de densidad del mismo cuadro (luz residual fuera de los nodos, rejilla de 27×10): nodos en los márgenes (entran al cuadro al derivar), 240 manchas de bokeh grandes y tenues, y 90 puntitos sueltos medio desenfocados. Los nodos sin velocidad medida usan el giro de conjunto más una dispersión aleatoria.
- **Profundidad:** cada nodo tiene una profundidad `z`; su radio de confusión es `r = 3.6 + 0.06·|z|` px. La intensidad baja con el tamaño (`(r0/r)^1.6`) y el borde del disco se ablanda con el desenfoque.
- **Líneas:** cada nodo se une con sus 6 vecinos más cercanos en 3D (la profundidad pesa la mitad), hasta 170 px; las manchas extra, con 1 solo vecino; los puntitos sueltos, con ninguno. Cada línea es una tira subdividida con perfil gaussiano cuyo ancho sigue el desenfoque de cada extremo (≈1 px en foco, ancha y tenue fuera de foco) y se apaga al alargarse.
- **Movimiento lineal** por nodo: `p(τ) = p0 + v·τ`, en las 3 dimensiones (la deriva en `z` hace que algunos nodos entren y salgan de foco).
- **Luz aditiva** en búferes de coma flotante (`HalfFloatType`) y un pase final que la comprime sobre el fondo medido: `BG + MAXC·(1 − e^(−L/MAXC))`, con tramado de ±0.5/255 contra bandas.
- **Loop:** el original es un loop con fundido largo. La réplica hace lo mismo: dos tomas de la misma red, en `τ = t` y en `τ = t − DUR`, se acumulan cada una en su búfer y se funden **sobre la imagen ya comprimida** (como un fundido de video) con `smoothstep` entre 2.2 s y 5.6 s. En `t = DUR` solo queda la segunda toma, en `τ = 0`, idéntica a `t = 0`.

## Mediciones del original

- **Tipo de loop:** no es de ida y vuelta (el cuadro `t` no se parece al `DUR − t`), no tiene cortes ni cuadros repetidos (la diferencia entre cuadros consecutivos nunca es 0) y no cierra con fundido a negro. Es un **fundido cruzado largo**: el p99.9 del verde baja de 78 a ~55 entre ~2.2 s y ~5.6 s (mínimo a los ~3.9 s) mientras la media no cambia, y la diferencia entre cuadros consecutivos cae a la mitad en ese tramo (0.70 → 0.37), como pasa cuando dos imágenes a media intensidad se mueven a la vez.
- **Fondo:** moda `rgb(8,10,37)`, también `6,10,39` y `8,12,41`; se usa `rgb(7.2,10.3,38.4)`.
- **Colores:** nodos nítidos `rgb(8,80,125)` (Δ sobre el fondo ≈ 0,70,88); máximo `rgb(40,87,135)`; bruma media `rgb(8.5,34,71)`. Un solo tono cian azulado; el rojo casi no sube.
- **Brillo:** RGB medio `7.4/13.2/42.5` y p99 del verde 53 en t = 0; en t = 4 (mitad del fundido) p99 40 y p99.9 55.
- **Nodos:** radio de ~3.5–4 px a media altura; en la escala de 6 px hay dos poblaciones (pico G ≥ 44: nodos grandes nítidos; pico 13–31: puntitos desenfocados sin líneas propias).
- **Movimiento:** se siguieron ~100 nodos entre cuadros separados 0.33 y 0.5 s. Rapidez p25/p50/p75 = 10/14/19 px/s. Un ajuste afín da `vx ≈ −2.4 − 0.007·(y − 239)`, `vy ≈ 2.0 − 0.017·(x − 651) + 0.021·(y − 239)` (la izquierda baja, la derecha sube), pero explica poco: el resto es movimiento propio de cada nodo (rms ≈ 14 px/s).
- **Densidad por columnas de 100 px** (verde sobre el fondo, t = 0): `1.5 2.5 4.4 4.2 6.1 2.7 0.8 0.8 1.3 2.7 5.6 7.6 1.8`, con el hueco en x ≈ 600–900.

Réplica contra original, a 1302×478:

| t | RGB medio (réplica / original) | p99 G | p99.9 G | píxeles G > 40 |
|---|---|---|---|---|
| 0 | 7.3/13.5/42.6 · 7.4/13.2/42.5 | 52 · 53 | 83 · 78 | 2.1 % · 2.1 % |
| 2 | 7.3/13.5/42.6 · 7.4/13.7/43.3 | 51 · 58 | 83 · 79 | 1.9 % · 2.7 % |
| 4 | 7.3/13.5/42.5 · 7.5/13.5/42.9 | 41 · 40 | 54 · 55 | 1.1 % · 1.0 % |
| 6 | 7.3/13.7/42.9 · 7.6/13.8/43.5 | 53 · 54 | 83 · 78 | 2.1 % · 2.2 % |

Las velocidades de la réplica, medidas con el mismo seguidor de nodos: mediana 14.1 px/s (original 14.2) y el mismo giro de conjunto (`vy ≈ −0.017·x`).

## Cómo usarlo

```bash
cd marketing/managed-contact-center-performance-and-quality
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png, aclarada: ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de nodos y líneas |
| `nodes` | 1 | Brillo de los nodos y manchas |
| `lines` | 1 | Brillo de las líneas |
| `blur` | 1 | Cuánto se desenfoca la profundidad (0 = todo nítido) |
| `speed` | 1 | Multiplica la deriva de los nodos |
| `bokeh` | 1 | Cantidad de manchas de bokeh extra (240) |
| `dust` | 1 | Cantidad de puntitos sueltos (90) |
| `k` | 6 | Vecinos con los que se une cada nodo |
| `dmax` | 170 | Largo máximo de una línea, en px del cuadro de referencia |
| `zs` | 0.5 | Peso de la profundidad al elegir vecinos |
| `fade` | 2.2,5.6 | Ventana del fundido entre las dos tomas, en s |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 3 | Semilla del azar (otra siembra de márgenes, bokeh y velocidades) |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **La bruma.** En el original la bruma desenfocada es más "humosa" (planos y abanicos de líneas muy desenfocados, con formas alargadas); en la réplica sale de manchas redondas y líneas desenfocadas, y se ve algo más punteada.
- **Nodos fuera de t = 0.** En t = 0 (y en t = 8) la posición de los nodos visibles es la del original; hacia el centro del loop la réplica extrapola con velocidades lineales y la disposición se aleja poco a poco de la del original (la densidad, el brillo y el ritmo sí coinciden).
- **Las líneas** se eligen por vecinos más cercanos, no copiadas del original: el trazado de la red y la cantidad de líneas por nodo se parecen, pero no son las mismas líneas. El original tiene abanicos algo más largos y brillantes en sus nodos grandes (p99 de 53–58 contra 51–53).
- **Los nodos más brillantes** quedan apenas por encima del original (p99.9 de 83 contra 78) donde se cruzan nodo y líneas.
