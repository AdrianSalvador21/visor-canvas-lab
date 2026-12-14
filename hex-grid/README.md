# Rejilla de hexágonos, loop de 8 s

Réplica del banner *AI Engineering* (video original de 8 s, 1302×478; los cuadros de referencia están en `ref/`).

**Tres capas de rejilla de hexágonos** (lados verticales) a distintas profundidades **bajan de arriba hacia abajo**:
- la delantera es grande y nítida (~3.5 celdas a lo ancho);
- la media y la trasera son más chicas, tenues y suaves, y bajan más lento (paralaje).

Las celdas de las 3 capas **se encienden al azar con efecto espejo**: al prenderse, un reflejo diagonal barre la celda, y mientras está encendida conserva una faceta superior más clara, como un vidrio pulido. Al apagarse **dejan su contorno**. Siempre hay alguna celda prendida, así que nunca queda todo apagado. Cada celda tiene su propio contorno, discreto y separado del vecino por un pasillo, así que se ven contornos dobles con nodos en los vértices. Encima, trazos finos a ±30° y verticales aparecen y se deslizan.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Rejillas en un shader de pantalla completa** (Three.js). Por cada píxel y cada capa se calcula:
  - la celda hexagonal (coordenadas axiales) y la distancia a su borde, que da el contorno a `gap` del borde compartido (contornos dobles) y su resplandor;
  - el vértice más cercano, que da los nodos;
  - el encendido de la celda y su reflejo.

  Así, el desplazamiento y los encendidos son exactos a cualquier resolución.
- **Medidas:** la capa delantera está medida en `ref/ref-2.3.png`: una celda con centro en (463, 300) y 375 px entre lados verticales.
- **Velocidad y loop:** cada capa baja exactamente un período vertical de su rejilla (dos filas, 3R) por loop. La delantera recorre 650 px en 8 s ≈ 81 px/s; en el original se midieron ~75–80 px/s.
- **Encendido:** cada celda tiene hasta 3 encendidos repartidos al azar en el loop, cada uno con su probabilidad (~25 % de las celdas prendidas en promedio por capa). Cada encendido aparece en 0.45 s mientras el reflejo cruza la celda (0.75 s), se mantiene 0.6–2 s y se apaga en 0.8 s. El horario depende solo de la columna (2q + r) y de la paridad de la fila, que el desplazamiento de dos filas conserva, así que el loop cierra sin costura.
- **Colores:** fondo `rgb(7,9,35)`, medido en el original. Las celdas encendidas son 62 % azul, 24 % cian y 14 % lavanda, con degradado vertical y borde superior claro.
- La versión anterior (celdas sueltas que subían) quedó en `_old/` (no se versiona).

## Cómo usarlo

```bash
cd marketing/hex-grid
npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido (menos de 1 = más apagado) |
| `fill` | 1 | Cantidad de encendidos (1.5 = más celdas prendidas a la vez) |
| `layers` | 3 | Capas de rejilla (1 = solo la delantera) |
| `lines` | 1 | Cantidad de trazos finos |
| `dur` | 8 | Duración del loop en segundos (más alto = las capas bajan más lento) |
| `seed` | 3 | Semilla del azar (otra distribución de encendidos) |
| `t` | 0 | Instante inicial |

`out/`, `node_modules/` y `_old/` no se versionan.
