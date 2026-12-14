# Túnel HUD con bokeh, loop de 8 s

Réplica del banner *Services* (video original de 8 s, 1302×478, 30 fps, 240 cuadros; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3` porque el original es muy oscuro). Es un túnel HUD visto desde adentro, con el punto de fuga abajo a la derecha (≈ 900, 455) y la cámara avanzando lento hacia él:
- un **núcleo** con el agujero oscuro, un anillo de luz azul desenfocado y una nube de bokeh chico;
- **arcos concéntricos** finos violeta, azul y cian (continuos, dobles o punteados), nítidos a media distancia;
- **trazos de circuito**: tramos radiales largos y escalones (arco + quiebre radial + arco) con un nodo cian en la punta, sobre todo a la izquierda;
- **polvo** de puntos diminutos blancos y cian en la zona media;
- **bokeh** de discos azules, chicos en el núcleo y grandes en las orillas, más fuerte del lado derecho;
- **barras de luz cercanas**, muy desenfocadas, en las orillas.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Mediciones del original

- **Movimiento:** zoom radial puro, sin giro. El promedio de los 240 cuadros muestra estelas que salen todas del punto de fuga. Medido con correlación en log-radio y con la escala que mejor alinea cuadros separados 1 s: ≈ ×1.04–1.06 por segundo, es decir **×1.4–1.5 por loop** (la réplica usa ×1.45). La parte de adentro avanza algo más lento que las orillas (≈ 0.03 contra 0.04 de log-radio por segundo).
- **Punto de fuga:** entre (895, 445) y (940, 500) según el segundo; se usa (900, 455).
- **Ritmo:** constante. El brillo medio por medio segundo no varía más de ±1 nivel: no hay oleadas ni pulsos. Los elementos aparecen, se alejan y se apagan solos.
- **Loop:** el original ya cierra (PSNR cuadro 0 contra 239: 45 dB).
- **Colores:** fondo más oscuro `rgb(7,8,38)`, zona media `rgb(9,10,48)`. Trazos `rgb(26,41,119)`, cian `rgb(27,76,133)`, puntos lavanda `rgb(88,88,130)`.
- **Brillo (luma):** media 15–16.6, p5 10, p50 11.5–12.7, p99 50–69, máximo ≈ 92.
- **Desenfoque:** nítido a media distancia (r ≈ 250–450 px). El núcleo y las orillas están borrosos, y el lado derecho más que el izquierdo: la pared derecha del túnel está más cerca de la cámara.

Se comparó contra 30 originales más (PSNR en gris de los primeros 60 cuadros): el más parecido da 27.8 dB, el mismo nivel que cualquier par de banners oscuros. Este video no repite ninguna réplica existente.

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js). Cada píxel se pasa a coordenadas polares alrededor del punto de fuga: log-radio `u` y ángulo `θ`.
- **Capas por celdas:** cada capa reparte sus elementos en una rejilla de celdas en (`u`, `θ`). Cada celda tiene a lo sumo un elemento, con tipo, color, tamaño y fase decididos por un azar con semilla. Las capas son arcos, circuitos, polvo (dos densidades), bokeh y barras. Por píxel se revisan solo las celdas que pueden alcanzarlo.
- **Ciclo de vida, y por eso loop sin costura:** cada elemento vive exactamente un loop con su propia fase. Nace, se aleja del centro `ln(zoom)` en log-radio y se apaga. Su estado depende de `fract(t/DUR + fase)`, así que `t = DUR` es idéntico a `t = 0`. Como las fases están repartidas, la densidad y el brillo se mantienen constantes, igual que en el original.
- **Profundidad y desenfoque:** se usa una profundidad aparente `ρ = r·g(θ)`, donde `g` crece del lado derecho. De ella salen:
  - el radio de desenfoque: ~8 px en el núcleo, ~0.4 px a media distancia y hasta ~24 px en las orillas;
  - el grosor de los trazos y el tamaño del bokeh, que crecen con `ρ` como en perspectiva.

  Los trazos son gaussianos con energía conservada (más anchos = más tenues) y el bokeh son discos con borde suave. No hay `shadowBlur` ni posproceso.
- **Núcleo:** un resplandor azul en r ≈ 150, un borde más claro en r ≈ 205 (más fuerte arriba a la izquierda) y el agujero oscuro (r < 35–95).
- **Colores:** fondo `rgb(7,8,38)` medido, mezcla aditiva y una compresión suave de los picos para que el máximo quede cerca del original. Tiene tramado de ±0.5/255 contra bandas.

## Cómo usarlo

```bash
cd marketing/services
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (aclarar ambas para verlas)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
ffmpeg -i out/stills-seq.png -i ref/ref-sheet.png -filter_complex "[0]scale=1300:-1[a];[1]scale=1300:-1[b];[a][b]vstack" out/cmp-seq.png
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado y se pida: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. `node_modules/` se copió de `../hex-grid/`.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido |
| `x3` | — | Vista aclarada, para comparar con `ref/*-x3.png` |
| `zoom` | 1.45 | Cuánto avanza el túnel por loop (más alto = más rápido) |
| `density` | 1 | Cantidad de elementos (arcos, circuitos, polvo, bokeh, barras) |
| `blur` | 1 | Multiplica el desenfoque |
| `cx`, `cy` | 900, 455 | Punto de fuga, en px del cuadro de referencia |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 3 | Semilla del azar (otra distribución de elementos) |
| `t` | 0 | Instante inicial |

## Resultado de la verificación

- **Brillo (luma, cuadros de 1302×478):** media 15.1–16.1 (original 14.9–16.6); p99 45.8–48.8 (original 50–69); máximo 114–137 (original ≈ 92).
- **Loop:** `node render.mjs --loopcheck` da PSNR t=0 contra t=8: **inf**. El último cuadro contra t=0 da 39.3 dB, lo mismo que dos cuadros consecutivos cualesquiera (38.8 dB).

## Diferencias abiertas

- **Núcleo:** en el original es un anillo más saturado, con bokeh más fino y anillos borrosos concéntricos bien marcados. En la réplica se lee más como una "dona" uniforme de discos.
- **Lado derecho:** el original tiene manchas grandes muy claras (blanco-cian) en el borde derecho, abajo y arriba. La réplica tiene bokeh y halo ahí, pero más tenues.
- **Densidad de líneas en la zona media:** el original tiene más tramos radiales y marcas cortas arriba del núcleo. La réplica queda algo más vacía y con los arcos más regulares.
- **Barras cercanas:** en el original son pocas, diagonales y salen del borde inferior izquierdo. En la réplica aparecen en ángulos más variados y a veces arriba a la izquierda.
- **Picos:** el p99 queda algo por debajo del original y el máximo algo por encima (nodos cian superpuestos).
- **Paralaje:** el zoom es uniforme. No reproduce que el centro avance algo más lento que las orillas, ni el leve vaivén del punto de fuga.

`out/` y `node_modules/` no se versionan.
