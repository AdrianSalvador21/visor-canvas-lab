# Caleidoscopio hexagonal de circuitos, loop de 8 s

Réplica del banner *Outcome-Driven AI Pods For Defined Business Results* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`).

Es un **caleidoscopio con simetría D3** alrededor del centro del cuadro: un hexágono central (lados planos arriba y abajo) con **anillos hexagonales concéntricos de puntos LED**, azules por dentro y naranjas por fuera, rodeado de **pistas de circuito** con quiebres, "píldoras" y pads que, al reflejarse, forman los chevrones `<` `>` y las "Y" de los bordes. **Nada se desplaza**: todo está fijo en su radio y lo que anima el banner es el encendido, el apagado y el cambio de grosor/desenfoque de cada anillo, más un parpadeo por tramos.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Ritmo del original (segundo a segundo)

| Tiempo | Qué pasa |
|---|---|
| 0 – 1.2 s | Solo naranja: el hexágono grande (ρ ≈ 246) en trazos, las pistas exteriores y el resplandor del centro. Aparecen las "Y" azules de los bordes (~0.6 s). |
| 1.2 – 2.0 s | Se encienden los anillos azules interiores (ρ ≈ 108 y 196), finos; a 1.8 s, manchas desenfocadas sobre ellos. |
| 2.0 – 4.4 s | Banda gruesa: los anillos azules llenan 3-4 filas con resplandor; máximo de brillo del cuadro (2.6 – 3.0 s). El centro naranja se enciende fuerte. |
| 4.4 – 5.0 s | Los anillos vuelven a ser finos con manchas desenfocadas en las esquinas. El centro se apaga (4.4 – 5.2 s). |
| 5.0 – 6.6 s | Anillos finos; los azules exteriores (ρ 400 – 750) en su máximo; el centro naranja vuelve (5.6 s). |
| 6.6 – 7.3 s | Manchas desenfocadas otra vez; leve repunte de brillo (7.0 s). |
| 7.3 – 8 s | Todo se apaga hacia el estado inicial. |

El original **no es un loop perfecto** (el cuadro 239 difiere del 0: RMS 5.7 contra ~1 entre cuadros consecutivos), no es de ida y vuelta (t contra 8 − t no coincide), no repite cuadros (30 fps reales) y no tiene cortes ni fundidos. La réplica cierra sin costura interpolando las tablas de forma periódica.

## Cómo está hecho

- **Shader de pantalla completa** (Three.js). Cada píxel se pliega a la cuña fundamental de 60° (espejos en 0°, 60° y 120°) y se pasa a coordenadas de lado de hexágono: `u = ρ·√3/2` (distancia al centro en la normal del lado) y `v` a lo largo del lado. Ahí cada elemento es geometría euclidiana simple:
  - **segmentos de puntos** con 1 a 4 filas paralelas (paso de 4.5 px entre puntos y entre filas, punto gaussiano de ~0.85 px), opcionalmente en trazos (el hexágono de ρ ≈ 246), con un resplandor gaussiano alrededor;
  - **pads** (círculos de puntos) y **manchas** gaussianas (bokeh y resplandor del centro);
  - **polvo de chispas** azules que titilan.
- Los elementos (89) se describen en JS como `ring(ρ, [[s1, s2], …])`, `seg(ρ1, s1, ρ2, s2)`, `pad`, `blob` y `segXY`, con `s ∈ [0, 1]` del vértice a la esquina del lado. Se leyeron de un "desenrollado" de la cuña (`analisis/unwrap.cjs`, `analisis/uwmax.cjs`): imagen ρ × s de cada cuadro promediando las 6 copias.
- **Rendimiento:** los elementos se indexan por franjas de `u` de 24 px, así que cada píxel recorre solo los que lo pueden tocar. Un cuadro de 1920×704 tarda ~0.2 s en Chrome headless (SwiftShader), más ~0.6 s de la captura PNG.
- **Ritmo:** tabla `ENV` (17 bandas de ρ × 40 muestras, cada 0.2 s) con el brillo medio de cada familia de anillos en el original, interpolada con Catmull-Rom periódico. Encima, cada pista parpadea por tramos de ~34 px con un ruido de valor periódico (20 celdas por loop). Dos tablas más, leídas cuadro a cuadro, controlan los anillos azules interiores: `TH` (banda gruesa) y `BB` (manchas desenfocadas).
- **Calibración:** `GAIN` ajusta el brillo de cada banda para que su media coincida con la del original (`analisis/cal.sh` + `analisis/autogain.cjs`).
- **Loop:** las tablas y el ruido son periódicos en 8 s; `t = 8` es idéntico a `t = 0`.

## Mediciones

- **Simetría:** reflexión en 0°/60°/120° con error medio 4.3 (de 0-765) contra 27 de referencia (desplazamiento cualquiera); la reflexión en 90° (espejo izquierda-derecha) da 18 y la rotación de 60° da 23, así que no es D6.
- **Centro:** (650.5, 238.5). Hexágono grande: ρ ≈ 246 (borde superior en y ≈ 21).
- **Radios (ρ hexagonal):** naranja en 0-45 (centro), 55, 246, 300-345 (circuito 1), 480-545 (circuito 2), 600-670 (circuito 3); azul en 80-122, 140, 175-230, 240, 350, 400, 455, 560-590, 690, 752.
- **Movimiento:** kimógrafos horizontal, vertical y a lo largo de cada anillo: todas las líneas son verticales, es decir, **0 px/s**; lo que cambia es el brillo.
- **Fondo:** `rgb(8, 10, 35)` (p1 del cuadro).
- **Colores:** naranja de puntos ≈ `rgb(72, 55, 45)`, núcleos amarillentos ≈ `rgb(94, 79, 77)` (máximo), resplandor naranja ≈ `rgb(45, 22, 34)`; azul de los anillos ≈ `rgb(15, 40, 105)` con núcleos ≈ `rgb(41, 75, 137)`.
- **Brillo medio (luma):** 14.6 a t = 0, máximo 24.2 a 2.8 s, 21 entre 4.5 y 5.8 s, 17 a 6.6 s, 20 a 7.1 s y 15 a 7.9 s. La réplica sigue esa curva con una diferencia de menos de 1 nivel en casi todo el loop. El p99 ronda los 60-70 en los dos (a t = 0 la réplica queda en ~40 contra 50).
- **Desenrollado:** dentro de la cuña (ρ, s) hay puntos LED cada 4.5 px, filas cada 4.5 px y pads de 4-5 px de radio.

## Cómo usarlo

```bash
cd marketing/outcome-driven-ai-pods-for-defined-business-results
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png, un cuadro exacto por segundo)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para recalibrar el brillo por banda: primero se extrae el original una sola vez (`ffmpeg -i "<original>.mp4" -f rawvideo -pix_fmt rgb24 out/all.rgb`), después se corre `sh analisis/cal.sh 2 | node analisis/autogain.cjs`.

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Brillo de todo el contenido |
| `halo` | 1 | Resplandor/desenfoque alrededor de las pistas (0 = solo puntos) |
| `noise` | 1 | Parpadeo por tramos (0 = cada anillo sigue solo su tabla) |
| `spark` | 1 | Polvo de chispas azules (0 = sin chispas) |
| `seed` | 7 | Semilla del parpadeo y de las chispas |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo |

## Diferencias que siguen abiertas

- Las pistas de circuito son una **aproximación**: los radios, los tramos y las píldoras principales están en su lugar, pero el original tiene más detalle fino (quiebres pequeños, horquillas en "Y" naranjas y pads sueltos) que no se modeló uno por uno.
- El parpadeo por tramos es un ruido procedural: sigue el ritmo de cada banda, pero no el encendido exacto de cada tramo en cada cuadro.
- El desenfoque del original es óptico (bokeh con borde): aquí es un resplandor gaussiano, más suave.
- En la banda gruesa (2 – 4.4 s), los anillos azules de la réplica se ven algo más parejos y "de panel LED" que en el original, donde parecen más un tubo de neón con textura de puntos.
- Las manchas desenfocadas azules se ubicaron en dos posiciones medidas (ρ 110 en las esquinas y ρ 198 con s ≈ 0.74); en el original hay alguna más que aparece y se va.
- El original no cierra el loop (salta del cuadro 239 al 0); la réplica sí, así que los últimos ~0.2 s se funden suavemente hacia el estado inicial.

`out/` y `node_modules/` no se versionan. Los scripts de medición están en `analisis/`.
