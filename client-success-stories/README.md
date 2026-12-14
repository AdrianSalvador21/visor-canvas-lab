# Ciudad digital de luz, loop de 8 s

Réplica del banner *Client Success Stories* (video original de 8 s, 1302×478; los cuadros de referencia están en `ref/`).

Es una **"ciudad digital" de luz vista en perspectiva**. Una franja de rieles azules y violetas cruza el cuadro en diagonal, de abajo a la izquierda hacia arriba a la derecha, por el giro de la cámara. Pasa cerca de un punto de fuga en (420, 225). Entre los rieles hay **contenedores**: cajas de alambre alineadas con el haz, a veces con una cara azul translúcida. Debajo hay un piso de rejilla con líneas en abanico y filas de puntos. Arriba y a los lados hay paneles rosados translúcidos, pilares de luz blanca, escalones magenta, cajas azules, rayos amarillos, nodos blancos y cadenas de puntos rojos (bokeh).

Las líneas **no están fijas**: cada una nace, se traza, vive un rato y se recoge desde la cola mientras se apaga. Los ciclos van escalonados, así que siempre hay líneas apareciendo y desapareciendo, como en el original.

El original es un **ida y vuelta**: los cuadros 0–119 van hacia adelante y los cuadros 120–239 son los mismos al revés (el cuadro *i* es igual al 239 − *i*). La réplica hace lo mismo: el tiempo de diseño `s = 4·(1 − |1 − 2t/DUR|)` recorre 0 → 4 → 0, así que el loop cierra solo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Geometría 3D en Three.js**, con cámara en perspectiva a altura ≈1 sobre el piso:
  - **Cintas de luz:** cada línea es un quad con perfil gaussiano y halo, partido en 8 tramos para que el ancho siga la perspectiva. Se recorta al tramo visible de su ciclo y contra el plano cercano, y se apaga con la distancia (niebla).
  - **Puntos:** brillos y discos bokeh instanciados.
  - **Paneles (contenedores):** cuadriláteros translúcidos con rayado horizontal, como estela de movimiento. Se revelan con un barrido de borde deshilachado y se recogen igual.

  Todo se suma con mezcla aditiva sobre un render target de punto flotante.
- **Ciclo de vida de cada línea** (`life = [inicio, trazo, espera, recogida]`, con período propio):
  - la punta avanza con suavizado de salida (cúbico: arranca rápido y frena al llegar) y brilla un poco más mientras avanza;
  - la cola se recoge con suavizado de entrada y salida, y la línea baja a ~45 % de brillo mientras se va;
  - en los rieles del haz, ~78 % tiene ciclo (período 1.6–4.2 s, trazo 0.3–0.8 s, recogida 0.4–0.9 s, fase al azar); el resto queda fijo y da estructura;
  - las polilíneas (escalones, escuadras, escaleras) corren arista tras arista; las cajas de alambre trazan sus aristas con 0.05–0.11 s de desfase, y sus vértices se encienden cuando llega el trazo;
  - los destellos sobre un riel solo se ven cuando el trazo de ese riel los cubre; las filas y columnas de puntos se encienden en ola;
  - los elementos con envolvente (paneles rosados, escalones, rayos) se trazan al entrar y se recogen al salir.
- **Cámara sin pausas:** se definen *velocidades* con claves suavizadas y se integran, así nada se detiene en seco dentro de la ida. Antes, el giro y el alejamiento iban por tramos con mesetas, y eso se veía "tieso". La cámara se aleja, se desliza de lado (paralaje: lo cercano se mueve más) y gira.
- **Profundidad:**
  - desenfoque según la distancia al plano de foco (11 unidades): lo cercano se ve más ancho y suave, **con la misma energía** (más ancho = más tenue), así no se vuelve bruma;
  - niebla con la distancia;
  - una capa de estelas cercanas y desenfocadas, con paralaje fuerte.
- **Ubicación de los elementos:** cada uno se coloca tal como se ve en el original en un instante dado. La función `W(sd, x, y, d)` convierte un punto de pantalla, a una profundidad dada, en un punto del mundo, deshaciendo la posición y el giro de la cámara en ese instante. Así, la composición de cada segundo calza con la referencia, y la paralaje y la perspectiva salen solas.
- **Familias de líneas:**
  - rieles que cruzan casi de lado, con su punto de fuga a ~2600 px, fuera del cuadro a la derecha: forman la franja de líneas casi paralelas;
  - cajas de alambre (contenedores) con las mismas direcciones;
  - pocos rieles de la calle a lo largo de z;
  - un piso con rejilla en ambas direcciones y filas de puntos, iluminado en 0–1.5 s y al final.
- **Pase final:** suma el fondo medido y comprime los brillos por canal (`BG + M·(1 − e^(−c/M))`). Así los picos quedan pastel, como en el original (~rgb(88,82,130)). También aplica una estela direccional a lo largo del horizonte, más larga cuanto más rápido va la cámara, y un tramado de ±0.5/255.

## Mediciones del original

- **Fondo:** `rgb(7,9,36)`.
  - Media del cuadro ≈ rgb(15,10,48) en 0–1 s y ≈ rgb(11,10,45) en 2–4 s.
  - Luminancia p50 ≈ 11–13 y p99 ≈ 36–41 (24 en t = 4).
  - Máximo ≈ 90: el original está muy apagado y con poco contraste.
- **Colores:**
  - azul dominante ≈ (21,16,82) y violeta ≈ (27,12,88): poco verde, muy saturados;
  - magenta y rosado en paneles y escalones;
  - acentos amarillos y blancos, con picos de ≈ (88,82,110–130);
  - puntos rojos y naranjas.
- **Movimiento** (`out/flow.cjs`: flujo por bloques a 30 fps con ajuste afín alrededor del punto de fuga, cada 0.1 s; y cortes x-t / y-t para ver las trayectorias):
  - **Contracción** hacia el punto de fuga (la cámara se aleja): ~0.5 %/0.1 s en 0–0.5 s, ~0.9 % en 0.8–1.3 s, ~0.4 % en 1.7–2.6 s y casi nula en 2.7–4 s.
  - **Giro:** levemente horario en 0–1.6 s (+2° en total); antihorario fuerte en 2.0–2.5 s (~0.85° cada 0.1 s) y sostenido hasta 3.7 s. La inclinación del haz va de ~7° a ~14°.
  - **Deriva lateral:** el contenido se desliza a la izquierda ~20 px/s en 0–2 s, ~6 px/s en 2.2–3.4 s y ~14 px/s al final. En vertical, ~6 px/s hacia abajo y luego ~4 px/s hacia arriba.
  - En los cortes y-t las trayectorias son **curvas continuas**: las líneas suben de forma pareja (sin mesetas) y cada traza nace y muere en 0.5–2 s.
  - A 30 fps, las líneas del abanico del piso cambian cada 0.1–0.2 s: se disparan desde el horizonte, se alargan y se recogen.
  - La vuelta es exactamente la ida al revés, con cambio de sentido brusco en t = 4 y t = 0.
- **Ritmo:**
  - **0–1.4 s:** muros de paneles rosados a la derecha y a la izquierda con pilares blancos, piso iluminado con abanico azul, rayos amarillos (desde 0.3 s), nodos blancos y una cadena de puntos rojos que crece hacia el punto de fuga (0.5–1.7 s).
  - **1.4–1.9 s:** los paneles rosados se apagan y aparecen los escalones magenta (arriba al centro y a la izquierda), la caja azul, la escalera amarillo-blanca y el panel azul vertical.
  - **2–3 s:** piso casi a oscuras, con columnas punteadas.
  - **3.2–4 s:** vuelve el abanico del piso hacia abajo a la derecha, con filas de puntos azules y cadenas rojas tenues.

| Instante | Media ref. (r,g,b) · p99 | Media réplica · p99 |
|---|---|---|
| 0 s | 15,10,48 · 39 | 15,11,48 · 41 |
| 1 s | 15,11,45 · 41 | 14,11,46 · 42 |
| 2 s | 11,10,46 · 36 | 10,10,43 · 34 |
| 3 s | 11,10,44 · 36 | 10,10,43 · 30 |
| 4 s | 11,9,50 · 24 | 10,10,45 · 24 |

Movimiento acumulado por fase (flujo por bloques a media resolución, original / réplica):

| Fase | Deriva x (px) | Contracción (%) | Giro (°) |
|---|---|---|---|
| 0–1.6 s | −15.5 / −13.9 | −10.9 / −12.5 | +2.1 / +3.5 |
| 1.6–2.7 s | −8.1 / −4.9 | −4.5 / −3.6 | −6.2 / −5.0 |
| 2.7–4 s | −7.0 / −7.0 | −0.1 / −0.5 | −5.5 / −3.4 |

## Cómo usarlo

```bash
cd marketing/client-success-stories
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png; versiones aclaradas en ref/*-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck      # PSNR t=0 vs t=8: inf
```

`node_modules/` se copió de `../hex-grid`. Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido (menos de 1 = más apagado) |
| `density` | 1 | Cantidad de rieles, cajas, líneas del piso y puntos |
| `roll` | 1 | Cuánto gira la cámara (0 = horizonte recto) |
| `retreat` | 1 | Cuánto se aleja la cámara durante la ida |
| `drift` | 1 | Deslizamiento lateral y vertical de la cámara (paralaje) |
| `life` | 1 | Velocidad de los ciclos de las líneas (2 = el doble de rápido; 0 = líneas fijas) |
| `dof` | 1 | Desenfoque por profundidad (0 = todo nítido) |
| `glow` | 1 | Halo de las líneas |
| `blur` | 1 | Estela de movimiento a lo largo del horizonte (0 = nítido) |
| `dur` | 8 | Duración del loop en segundos (ida + vuelta) |
| `seed` | 5 | Semilla del azar (otra distribución de rieles, cajas y puntos) |
| `t` | 0 | Instante inicial |

## Diferencias abiertas

- El haz del original es más denso y brillante en su centro, con más destellos blancos. En la réplica es algo más ralo, y en 2–3 s el p99 queda un poco bajo (30–34 contra 36).
- En 0–1.5 s la réplica tira algo más a lavanda. Los paneles rosados del original tienen una estela horizontal más larga y deshilachada, y su abanico del piso es más grueso y de un azul más saturado.
- El giro medido en 2.7–4 s es ~40 % menor que en el original, y aun así el giro de diseño termina en ~17.5° (el haz del original llega a ~14°). Parte del giro del original parece venir de líneas nuevas que nacen más inclinadas, no solo de la cámara; la réplica lo resuelve todo con la cámara.
- Las cajas de alambre y los rieles nacen con fases al azar; no copian una por una las líneas del original.

`out/` y `node_modules/` no se versionan. En `out/` quedan las herramientas de análisis:
- `frames.mjs`: cuadros densos de la réplica;
- `flow.cjs`: flujo por bloques;
- `colstat.cjs` y `cmpstats.cjs`: colores y brillo;
- `dense.sh` y `dense30.sh`: secuencias cada 0.2 s, original contra réplica.
