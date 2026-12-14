# Túnel de datos, loop de 16 s

Réplica del banner *AI Delivery Teams* (video original de 8 s, 1298×478; los cuadros de referencia están en `ref/`). Es un túnel de datos en azul monocromo: la cámara avanza hacia un punto de fuga en (0.5, 0.40) del cuadro, entre:
- estructuras de alambre;
- líneas largas horizontales y verticales;
- estelas rápidas que salen disparadas desde el centro;
- luces suaves en el piso y destellos desenfocados.

El avance es lento, como en el original: para que cada objeto complete vueltas enteras al túnel y el loop cierre sin costura a esa velocidad, el loop dura 16 s.

Sigue el mismo enfoque que `../brain-loop`, `../light-flow` y `../hud-loop`: una sola composición HTML con `window.seek(t)`. Sirve **en vivo en un canvas** (`composition.html?play`) y para **exportar el video** (`render.mjs`).

## Cómo está hecho

- **Three.js en un solo `<canvas>`**, con cámara en perspectiva. El punto de fuga se sube a y = 0.40 desplazando la vista (`setViewOffset`). El cuadro se escala por altura y se centra.
- **Estructura:**
  - cajas de alambre con aristas alineadas a los ejes: en pantalla salen horizontales y verticales, y las de profundidad apuntan al punto de fuga; algunas están incompletas y otras tienen rejilla en la cara frontal;
  - líneas largas y rieles a lo largo del túnel.

  Todo se reparte fuera de un pasillo central, con más contenido abajo, como en la referencia.
- **Movimiento** (en el vertex shader; el CPU solo actualiza `uT`): cada objeto tiene una z de referencia que avanza hacia la cámara con un número entero de vueltas por loop. La estructura da `speed` vueltas por loop (~9 unidades/s) y las estelas, 1–2 veces más. Al llegar a la cámara vuelve a entrar al fondo; aparece a media distancia (el fondo del pasillo queda oscuro) y se apaga antes de cruzar la cámara. El loop cierra sin costura.
- **Luces:** franjas suaves en el piso, bajo el punto de fuga, y paneles a los lados. Los destellos son puntos con tamaño en perspectiva y bordes suaves.
- **Posproceso:**
  1. Desenfoque radial: nítido cerca del punto de fuga y suave hacia los bordes, donde están los objetos más cercanos.
  2. Resplandor.
  3. Composición sobre el fondo `rgb(6,9,34)` (medido en el original), con el contenido a intensidad `dim` = 0.75. Queda apenas más vivo que el original.

## Cómo usarlo

```bash
cd marketing/data-tunnel
npm install
npm run preview        # http://localhost:4173/composition.html?play

npm run stills         # cuadros de control -> out/stills.png
# comparar contra el original, aclarado igual que ref/*-x3.png
node render.mjs --stills 2,5 --size 1298x478 --tag -x3 --query "x3"
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×708, 30 fps, 16 s) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 0.75 | Intensidad del contenido sobre el fondo (más alto = menos apagado) |
| `x3` | — | Vista aclarada, para comparar con `ref/*-x3.png` |
| `speed` | 1 | Velocidad de avance: vueltas de la estructura por loop (entero) |
| `blur` | 1 | Desenfoque hacia los bordes (0 = todo nítido) |
| `bloom` | 1 | Resplandor |
| `density` | 1 | Cantidad de estructura, estelas y destellos |
| `dur` | 16 | Duración del loop en segundos (más alto = avance más lento) |
| `seed` | 5 | Semilla del azar (otra composición) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
