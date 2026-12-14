# Túnel hexagonal, loop de 8 s

Réplica del banner *AI Studios* (video original de 8 s, 1300×478; los cuadros de referencia están en `ref/`). Es un túnel hexagonal caleidoscópico: hexágonos concéntricos (vértices a izquierda y derecha, lados a 60°) hechos de líneas punteadas y discontinuas azules, rojas y blanco-azuladas, simétricos en espejo (izquierda/derecha y arriba/abajo).
- Los anillos chicos del centro pueden verse completos.
- Los grandes solo muestran fragmentos: chevrones punteados sobre los lados inclinados, pares de guiones, manojos y corchetes gruesos azules en las orillas.

La cámara avanza lento (zoom infinito) mientras **ondas de luz recorren el túnel de adentro hacia afuera**: cada anillo se prende cuando el frente lo alcanza y se apaga después, quedando tenue. Medido en el original: una onda cada ~1.3 s (6 por loop), del centro a ~270 px en ~1 s, cada una con su intensidad. El centro queda oscuro y las orillas se desenfocan.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js). Cada píxel se pliega al primer cuadrante (espejo en 4 direcciones). Ahí se calculan su radio hexagonal y su posición a lo largo del perímetro, de 0 (centro del lado superior) a 1.5 (vértice lateral).
- **Anillos:** están en radios `exp(L0 + k·DL)` px (desde ~25 px, cada uno ×1.12). Cada anillo `k` tiene, por azar determinista:
  - un tipo: puntos, guiones, línea fina o barra gruesa (solo en las orillas);
  - un color: azul 60 %, rojo 22 %, blanco-azul 18 %;
  - 1–3 líneas paralelas;
  - sus tramos visibles: completos si es chico; si es grande, 1–2 fragmentos o un chevrón.

  Los puntos y guiones crecen y se separan hacia afuera (perspectiva), y el desenfoque aumenta con el radio.
- **Zoom y loop:** el zoom (×`zoom` por loop) mezcla dos copias del túnel a escalas consecutivas, con pesos que se intercambian a lo largo del loop. Así los anillos aparecen y se desvanecen, y el loop cierra sin costura.
- **Colores:** fondo `rgb(8,13,37)`, medido en el original. El contenido va a intensidad `dim` = 0.55, con un brillo medio similar al original.

## Cómo usarlo

```bash
cd marketing/ai-tunnel
npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original, aclarada (ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1300x478 --tag -x3 --query "x3"
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×706, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 0.55 | Intensidad del contenido (más alto = menos apagado) |
| `x3` | — | Vista aclarada, para comparar con `ref/*-x3.png` |
| `zoom` | 1.5 | Cuánto avanza el túnel por loop (más alto = más rápido) |
| `density` | 0.5 | Fracción de anillos visibles |
| `waves` | 6 | Ondas de luz por loop (más = más seguidas) |
| `span` | 3.2 | Separación entre ondas (más alto = el frente avanza más rápido) |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 4 | Semilla del azar (otro diseño de anillos) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
