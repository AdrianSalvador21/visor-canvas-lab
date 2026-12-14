# Anillos HUD con red plexus, loop de 8 s

Réplica del banner *Managed L2 L3 Technical Support For Business-Critical Platforms* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3`).

**Un HUD de anillos concéntricos sobre un plano inclinado**, visto en perspectiva: el eje mayor de las elipses baja a la derecha (~37°) y el lado cercano queda abajo a la izquierda. Tiene anillos rojos (uno completo, dos arcos gruesos, rayitas radiales, un anillo fino y barras radiales sueltas) y anillos cian (dos gruesos, finos con marcas y barras blancas abajo a la izquierda). Del lado lejano, arriba a la derecha, los anillos se pierden en filas de puntos desenfocados.

Delante hay **una red "plexus"**: nodos rosados y líneas finas cian, con profundidad de campo. En t = 0 está nítido el grupo de la izquierda, una maraña vertical entre x ≈ 180 y 400. Hacia t = 4 s el foco pasa al grupo del centro, de unos 10 nodos, y la izquierda se vuelve bokeh. Al centro hay un destello en cruz casi fijo.

**El original es una toma de ida y vuelta:** de 0 a 4 s la cámara orbita apenas, y de 4 a 8 s pasa lo mismo al revés.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Fondo:** mapa de baja frecuencia medido en el original. Es una rejilla de 41×15 celdas de 32 px con el color típico de la parte oscura de cada celda, tomada de los cuadros 0 y 120 y mezclada según la fase. Da el resplandor azul de la izquierda y de la esquina de abajo a la derecha, y el rincón oscuro de arriba a la derecha.
- **Anillos:** un shader de pantalla completa invierte la proyección en perspectiva del plano y dibuja cada anillo en coordenadas del plano (r, θ). Cada anillo puede tener arcos, rayado o barras radiales. La cámara es un modelo de 5 parámetros (centro, focal, giro del eje mayor e inclinación) ajustado con Nelder-Mead a las elipses de los anillos rojos en los cuadros 0, 60 y 120, y se interpola con la fase. Los radios, arcos y rayados salen de "desenrollar" el cuadro 60 en coordenadas (r, θ) y de perfiles radiales y angulares. El desenfoque crece con la distancia al plano de foco: más rápido del lado lejano y, hacia t = 4 s, también del lado cercano, porque el foco se acerca.
- **Red:** son 25 nodos y 43 líneas, como quads instanciados con mezcla aditiva.
  - La posición de cada nodo se siguió en el original y se interpola por tres claves: cuadros 0, 60 y 120.
  - Cada nodo tiene una profundidad `w`: 0 para el grupo izquierdo, 1 para el del centro.
  - Su desenfoque es `coc = 1.3 + 6.2·|fase − w|` px: un disco que se agranda y se apaga.
  - Las líneas se eligieron midiendo, desde cada nodo nítido, en qué direcciones sale una línea brillante. Se ensanchan con el desenfoque de sus extremos y se apagan al llegar al nodo, para no sumar luz en él.
- **Bokeh y polvo:** 60 discos tenues, anaranjados o azules, y 110 puntitos sembrados con `mulberry32`. Se mueven con el paralaje de su profundidad.
- **Loop:** la fase es una función par y periódica del tiempo (ida y vuelta), así que t = DUR es idéntico a t = 0.

## Mediciones (original)

- **Fondo:**
  - rincón de arriba a la derecha `rgb(6,11,37)`;
  - centro `rgb(9,17,49)`;
  - resplandor de la izquierda hasta ~`rgb(25,54,124)`.
- **Brillo del cuadro:**
  - original: media 15.6/22.8/61.4, p50 12/17/54, p99 65/62/123;
  - réplica (t = 2 s): media 16.1/22.8/61.2, p50 13/18/53, p99 68/63/128.
- **Colores sobre el fondo (Δ):**
  - anillo rojo ≈ (56–66, 18–34, 13–26);
  - cian grueso ≈ (15–20, 40–45, 50–55);
  - nodo nítido ≈ (72, 55, 57), con núcleo rosado;
  - nodo desenfocado ≈ (40, 26, 26);
  - línea nítida ≈ (11–20, 19–33, 18–34).
- **Geometría** (cuadro 60):
  - anillo rojo interior con centro (615, 272) y semiejes 260 × 136 px, girado −53°;
  - el resto en unidades de ese radio: arcos rojos gruesos 1.316 (θ 85–176° y 254–346°), rayado rojo 1.52, cian 1.68, rayitas rojas 1.78, rojo fino 2.075, barras rojas 2.03 (θ ≈ 126°, 261°, 306°), cian grueso 2.215, fino 2.6, barras blancas 2.97 (cada 2.4°).
- **Movimiento:**
  - el centro del anillo interior va de x = 608.5 a 621.2 px entre 0 y 4 s: lineal (0.115 px/cuadro) hasta ≈ 3.33 s, luego frena suave hasta parar en 4 s;
  - en el mismo tramo el eje mayor se achica de 265 a 255 px y el giro pasa de −52.4° a −53.6°;
  - los nodos del centro se corren ≈ (−45, −10) px y los de la izquierda ≈ (−8, −8) px;
  - de 4 a 8 s se repite al revés: el cuadro i coincide con el 240 − i, salvo detalles. Hay un giro seco en t = 0.
- **Ritmo:** no hay cortes ni fundidos y los 30 fps son reales (no hay cuadros repetidos). El foco pasa de la izquierda (0 s) al centro (4 s) y vuelve.

## Cómo usarlo

```bash
cd marketing/managed-l2-l3-technical-support-for-business-critical-platforms
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

`node_modules/` se copió de `../hex-grid` (three y puppeteer-core). Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad general de anillos, red y destello |
| `rings` | 1 | Brillo de los anillos |
| `blur` | 1 | Desenfoque de los anillos (0 = todo nítido) |
| `nodes` | 1 | Brillo de los nodos, el bokeh y el polvo |
| `lines` | 1 | Brillo de las líneas de la red |
| `dof` | 1 | Fuerza del desenfoque de la red |
| `bokeh` | 1 | Cantidad de discos de bokeh y puntitos |
| `swing` | 1 | Amplitud del movimiento de cámara y de la red (0 = quieto en la pose de mitad de recorrido) |
| `seed` | 5 | Semilla del bokeh y del polvo |
| `dur` | 8 | Duración del loop en segundos |
| `t` | 0 | Instante inicial |
| `x3` | — | Vista aclarada, como `ref/*-x3.png`, para comparar zonas oscuras |
| `play` | — | Anima en vivo con `requestAnimationFrame` |

`out/` y `node_modules/` no se versionan.

## Diferencias conocidas

- El original no es un espejo perfecto: entre el cuadro i y el 240 − i queda un error cuadrático medio de ~2, frente a ~0.6 entre cuadros consecutivos. Las barras blancas de abajo a la izquierda y algunos detalles de la red no se repiten exactos. La réplica es simétrica.
- La red es más rala que la del original: faltan algunas líneas largas, sobre todo las que salen del cuadro por arriba y algunas cruzadas del grupo del centro. El grupo izquierdo se armó con las líneas medidas, no con todas las que se ven.
- Los anillos se ven algo más nítidos y "vectoriales" que en el original, que tiene más resplandor. Del lado lejano, las filas de puntos son una aproximación con rayados desenfocados, no un calco.
- Las barras blancas tienen el período y la fase medidos, pero el modelo de cámara no es perfecto a r ≈ 3, así que la posición puede variar unos px. En el original, además, cambian un poco entre la ida y la vuelta.
- El destello en cruz del centro es una forma fija: no reproduce el detalle de rayos ni su leve cambio con el foco.
