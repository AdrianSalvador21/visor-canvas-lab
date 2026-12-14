# Túnel de circuitos con bokeh, loop de 8 s

Réplica del banner *Product Design* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`).

Es un **túnel de circuitos visto con profundidad de campo**, sobre azul marino muy oscuro:
- **arcos concéntricos y trazos radiales** con quiebres en ángulo recto (pistas de circuito), algún trazo oblicuo, nodos y muchos puntos de luz, azules y blanco-azulados, con algunos naranjas;
- todo gira alrededor de un centro **fuera de cuadro, abajo a la izquierda** (≈ 50, 690);
- la **zona central-izquierda está enfocada** (x ≈ 300–650); el borde izquierdo se suaviza un poco y **a la derecha todo se vuelve bokeh**: discos azules y naranjas de varios tamaños y estelas de los trazos desenfocados.

**La cámara avanza sin parar:** el patrón se agranda y gira despacio alrededor de ese centro (zoom con giro). **A mitad del loop (≈ 4 s) se pierde el foco** en todo el cuadro y baja el contraste; luego vuelve.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js) en **coordenadas log-polares** alrededor del centro: `u = ln r` y `θ`. Ahí un zoom con giro es un simple desplazamiento, y los arcos y radios del circuito son las líneas de una rejilla de celdas casi cuadradas (0.085 en `u` × 0.08 rad en `θ`).
- **Cuatro capas, todas con la misma red de periodicidad:**
  - **principal:** tramos de arco en corridas de 1–3 celdas, radios en pares, algún trazo oblicuo y puntos (nodos en las esquinas o sueltos);
  - **fina** (celdas de la mitad): la trama densa del circuito, más tenue; se apaga donde el desenfoque supera su celda;
  - **polvo** (celdas de un cuarto): puntos sueltos chicos;
  - **bokeh** (celdas de la mitad, solo a la derecha): fuentes de luz que, desenfocadas, quedan como discos.
- **Desenfoque por píxel, sin posproceso:** cada trazo es un perfil gaussiano que se ensancha con el desenfoque y baja su brillo (`(w0/σ)^0.95`); cada punto es un disco de radio `√(r0² + coc²)`, con borde más suave cuanto más desenfocado, y cada uno a su propia profundidad (±45 %). Los puntos "fuente" bajan menos al desenfocarse (`(r0/R)^0.35`) y por eso quedan como bokeh visible.
- **Zona enfocada medida:** la nitidez por bloques del original (energía del laplaciano en 10×4 bloques, promedio de 6 cuadros) da una elipse enfocada alrededor de (450, 330). El desenfoque es `8 · q^1.5` px, con `q` la distancia a ese centro normalizada (330 px hacia la derecha, 560 hacia la izquierda, 460 en vertical).
- **Manchas de densidad:** un ruido de valor en una red gruesa (también periódica) deja zonas llenas y huecos oscuros. Cerca del centro de giro las celdas se achican, así que ahí el brillo se compensa para que la esquina de abajo a la izquierda no se sature.
- **Colores:** luz aditiva comprimida sobre el fondo, `BG + TOP·(1 − e^(−E/TOP))`, con techo ≈ 0.40 (el original no pasa de luma ≈ 97). Más tramado de ±0.5/255 contra bandas.
- **Loop:** en un loop el patrón se desplaza exactamente un vector de su red (5 celdas en `u` y 3 en `θ` para la capa principal; las demás capas usan múltiplos). Cada celda se identifica por su clave canónica `(a − n·NU, b + n·M)`, que ese desplazamiento conserva, así que t = 8 s es idéntico a t = 0. La pérdida de foco es una campana centrada en 4 s, que en 0 y 8 s ya vale prácticamente cero. Todo es determinista (azar por hash con semilla).

## Mediciones del original

- **Fondo:** `rgb(7,9,35)` (el 2 % más oscuro); entre elementos, ~`rgb(8,12,41)`. Muy oscuro y de bajo contraste: luma media 16–18, p50 ≈ 13, p99 ≈ 64–67 y máximo ≈ 97.
- **Colores:** trazos y puntos azules `rgb(56,63,97)` en promedio (el 3 % más brillante), los más claros `rgb(88,96,128)`; puntos naranjas nítidos ~`rgb(80,50,47)`; bokeh azul `rgb(33–62, 63–75, 109–116)` y bokeh naranja-rojizo ~`rgb(58–68, 23–44, 36–50)`.
- **Movimiento:** flujo por bloques entre cuadros separados 0.5 s (ajuste de zoom + giro + centro por mínimos cuadrados, descartando el 30 % peor): zoom ln 0.0266 y giro −0.0150 rad cada 0.5 s, alrededor de (≈ 50, ≈ 690), constante a lo largo del loop. Por loop: **zoom ×1.53 y giro −13.8°** (sentido antihorario en pantalla: lo de la derecha sube). La réplica, medida igual, da ln 0.0259, −0.0153 rad y centro (32, 693).
- **Loop del original:** sin costura (el cuadro 239 difiere del 0 lo mismo que dos cuadros consecutivos); el movimiento es continuo, no es ida y vuelta.
- **Ritmo:** el cuadro está siempre lleno; lo único que cambia es la **pérdida de foco entre ~3.4 s y ~4.6 s** (nitidez a ~1/7 en 4.0 s, p99 de 64 a 37).

## Comparación con el original

| | Media luma | p50 | p99 |
|---|---|---|---|
| Original t = 0 | 18.0 | 13 | 67 |
| Réplica t = 0 | 17.9 | 15 | 63 |
| Original t = 4 (sin foco) | 16.4 | 15 | 37 |
| Réplica t = 4 | 15.6 | 14 | 45 |
| Original t = 6 | 17.1 | 13 | 64 |
| Réplica t = 6 | 18.3 | 15 | 65 |

`node render.mjs --loopcheck`: `PSNR t=0 vs t=8.000 … inf`.

## Diferencias que siguen abiertas

- El circuito del original es una escena 3D (capas a distintas profundidades con paralaje leve); aquí todo vive en una sola superficie log-polar, así que los trazos son más regulares: arcos y radios exactos, con pocos oblicuos.
- El original tiene aberración cromática (bordes rojo/cian) en el borde izquierdo desenfocado; la réplica no.
- El bokeh del original se agrupa en racimos (sobre todo naranjas, en la zona media-derecha) y deja la orilla derecha más oscura en algunos momentos; en la réplica está repartido de forma más pareja.
- El fondo entre elementos queda 1–2 niveles más claro (p50 15 contra 13).
- Durante la pérdida de foco el original además "aleja" el detalle (se ve más fino); la réplica solo desenfoca y baja el contraste.

## Cómo usarlo

```bash
cd marketing/product-design
npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png; aclarada: ref/ref-sheet-x3.png con --query "x3")
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido (menos de 1 = más apagado) |
| `x3` | — | Vista aclarada, para comparar con `ref/ref-sheet-x3.png` |
| `density` | 1 | Cantidad de trazos y puntos |
| `bokeh` | 1 | Cantidad y brillo del bokeh |
| `blur` | 1 | Multiplicador del desenfoque |
| `focus` | 450 | x del centro de la zona enfocada (px del cuadro de referencia) |
| `pull` | 1 | Pérdida de foco a mitad del loop (0 = sin ella) |
| `dur` | 8 | Duración del loop en segundos (más alto = avanza más lento) |
| `seed` | 7 | Semilla del azar (otro circuito) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
