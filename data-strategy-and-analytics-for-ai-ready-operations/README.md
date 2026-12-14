# HUD de circuito en caleidoscopio, loop de 8 s

Réplica del banner *Data Strategy And Analytics For AI-Ready Operations* (video original de 8 s, 1302×478; los cuadros de referencia están en `ref/`).

Un **HUD de circuito impreso** sobre azul marino muy oscuro, armado como un **caleidoscopio**:
- el centro (x ≈ 400–900) es simétrico en espejo horizontal y vertical: un recuadro con dos cuadrados oscuros, una barra central de puntos verdes con puntas en chevrón, líneas punteadas cian arriba y abajo, barras cian brillantes en las esquinas y trazos diagonales azules;
- los costados son simétricos por **rotación de 180°** (lo que está abajo a la izquierda reaparece arriba a la derecha): "husos" verdes (líneas verticales gruesas y brillantes en los bordes, finas en el centro), columnas de puntos cian, un panel de puntos, un circuito diagonal, hexágonos y un **tubo en L desenfocado**.

**El encuadre no se mueve.** Lo que anima es el encendido y apagado de cada grupo de elementos, con el ritmo del original:

| Momento | Qué pasa |
|---|---|
| 0–0.4 s | Casi vacío: solo trazos tenues (cápsula, esquinas, hexágonos) |
| 0.5 s | Golpe: se encienden los husos junto al recuadro, las barras cian y la cápsula punteada |
| 0.6–2 s | Todo baja; aparece el tubo en L (1.5 s) y suben los hexágonos |
| 2.2–3.3 s | Primer máximo: la barra central se llena desde las puntas hacia el centro, panel cian, bandas verdes |
| 3.4–4.4 s | Baja; la barra queda solo en el centro; se enciende el huso intermedio (x 355) |
| 4.5–5.6 s | Segundo máximo (barra completa, barras cian a pleno) |
| 5.7–7.1 s | Se apaga por partes; vuelve la cápsula con la barra partida |
| 7.2–8 s | Solo quedan los punteados horizontales del recuadro, los husos exteriores y las columnas cian; todo se apaga hacia el inicio |

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Grupos en canvas 2D, dibujados una sola vez.** Cada grupo (18 en total) se dibuja en un canal (R, G o B) de un canvas, con la simetría aplicada al dibujar (espejo doble en el centro, rotación de 180° en los costados). Así entran 3 grupos por textura.
- **Resplandor sin `shadowBlur` ni `filter`:** cada grupo se vuelve a dibujar a 1/3 de resolución y se desenfoca en JavaScript (caja de 3 pasadas) a dos radios (~3 y ~15 px). La GPU lo escala con filtrado lineal.
- **Un shader de pantalla completa** mezcla los 18 canales, cada uno con su color y su brillo del instante, y calcula por píxel el bokeh: el tubo en L, la banda verde, el panel cian y el halo de las columnas cian. Los dos cuadrados del recuadro tapan el resplandor y la bruma (quedan del color del fondo, como en el original). Al final, una curva suave comprime las luces, porque el original es de bajo contraste (luma máxima ≈ 88).
- **El ritmo está medido, no inventado.** Para cada grupo se midió el brillo medio de su zona en el original (sumando sus copias simétricas) en los 240 cuadros y se guardó como curva de 0 a 100 a 15 muestras por segundo. La barra central además tiene una tabla de 9 franjas verticales, porque se llena y se vacía por partes.
- **Loop:** las curvas son periódicas (después de la última muestra viene la primera), así que t = 8 s es idéntico a t = 0. Todo es determinista: el polvo de puntos usa `mulberry32` con semilla.

## Mediciones del original

- **Duración y tamaño:** 8 s, 30 fps, 1302×478. No es un loop de ida y vuelta (t contra 8 − t no coincide). Tampoco es continuo: el original salta del cuadro 239 al 0. La réplica cierra ese salto interpolando durante el último 1/15 s.
- **Fondo:** `rgb(11,12,42)` de moda y `rgb(10.4,12.4,42.2)` de promedio en t = 0.
- **Colores pico:**
  - husos verdes: ≈ `rgb(22,71,70)`;
  - barra central: ≈ `rgb(57,84,98)` en el núcleo;
  - barras cian: ≈ `rgb(67,81,131)`;
  - punteados cian: ≈ `rgb(49,74,116)`;
  - puntos blancos: ≈ `rgb(70,82,106)`;
  - tubo en L: ≈ `rgb(61,79,94)`;
  - hexágonos: ≈ `rgb(22,61,87)`.
- **Simetría:** en el centro (x ≥ 280) el espejo horizontal es casi exacto (diferencia cuadrática media 2–11, contra 250–500 de señal). En los costados la mejor es la rotación de 180°.
- **Movimiento:** las tiras de tiempo (columna central, fila y = 110) no muestran desplazamiento: los elementos no se mueven, se encienden y se apagan.
- **Brillo por segundo (media RGB):**

  | t | Réplica | Original |
  |---|---|---|
  | 0 s | 10.5, 12.8, 42.5 | 10.4, 12.6, 42.2 |
  | 1 s | 10.9, 16.0, 45.1 | 10.6, 16.3, 44.0 |
  | 3 s | 13.2, 26.1, 53.3 | 12.4, 26.5, 52.8 |
  | 5 s | 13.0, 25.6, 52.9 | 12.0, 25.6, 51.6 |
  | 7 s | 11.5, 18.0, 46.4 | 10.9, 18.3, 45.2 |

  Percentil 99 de luma en t = 3: 67.8 en la réplica contra 65.3 en el original.

## Cómo usarlo

```bash
cd marketing/data-strategy-and-analytics-for-ai-ready-operations
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png; ref/ref-sheet-x3.png es la versión aclarada)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

`node_modules/` está copiado de `../hex-grid`. Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido (menos de 1 = más apagado) |
| `glow` | 1 | Intensidad del resplandor de líneas y puntos |
| `bokeh` | 1 | Intensidad de los tubos, bandas y paneles desenfocados (0 = sin bokeh) |
| `seed` | 1 | Semilla del polvo de puntos y de los hexágonos chicos |
| `dur` | 8 | Duración del loop en segundos (estira o comprime todo el ritmo) |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Menos detalle fino que el original.** El original es una pieza de motion graphics muy cargada: decenas de glifos de circuito, puntos y hexágonos desenfocados a distintas profundidades. La réplica tiene los elementos principales en su lugar, con su color y su ritmo, pero se ve más limpia, sobre todo en los costados.
- **Los cambios de forma se resuelven con fundidos.** Por ejemplo, el tubo en L se repliega a los 7.2 s y la barra se parte en segmentos. El brillo por zona sí sigue la curva medida.
- **El primer tubo (0.6–1.4 s) es aproximado.** Es tenue y está más a la derecha que el tubo en L.
- **Las luces más fuertes no son tan blancas como en el original.** El p99 de luma queda 5–8 puntos por debajo en los momentos tenues (1, 2, 6 y 7 s); en los máximos (3 y 5 s) coincide. El máximo absoluto de la réplica es algo mayor (≈ 100 contra 88), en el núcleo de las barras cian.
- **Las curvas incluyen el brillo de lo que se superpone en cada zona.** En algunos instantes un grupo puede encenderse un poco antes o después que en el original.
