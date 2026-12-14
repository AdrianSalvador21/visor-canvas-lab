# Ciudad de circuitos, loop de 8 s

Réplica del banner *Insurance* (video original de 8 s, 1302×478, 30 fps). Los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3`.

Una **ciudad de circuitos en 3D** vista en tres cuartos desde arriba, sobre azul marino. Se ven:
- **bloques escalonados**: contornos rectangulares a distintas alturas con aristas que bajan al piso, dibujados como tubos de neón azules, como líneas finas o como hileras de puntos;
- **rayados densos**: láminas paralelas, a veces punteadas, arriba o en una cara del bloque;
- **peines** (tiras con travesaños), **columnas de puntos** (a veces en "Γ") y **líneas largas** a lo largo de los dos ejes del piso;
- algunas **paredes translúcidas** azules y **bloques de luz naranja**.

Solo una **franja a media altura está nítida**; arriba y abajo, todo se desenfoca (profundidad de campo). La escena **se desliza despacio hacia abajo a la izquierda** y sus grupos **se encienden y se apagan** con fundidos cortos. El ritmo es el del original: más lleno al principio, más vacío y oscuro hacia la mitad y otra vez lleno al final.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Geometría 3D** (Three.js, mezcla aditiva, MSAA ×4):
  - líneas finas (`LineSegments`);
  - puntos redondos (`Points`);
  - cuadriláteros para los tubos de neón (perfil suave a lo ancho y núcleo más claro), las paredes y los bloques de luz.

  Cada vértice lleva su color y la vida de su grupo.
- **Cámara:** fov 22°, cabeceo 48° y giro 38°. Se eligió con una búsqueda que ajusta tres cosas medidas en el original:
  - los ángulos de los ejes del piso en pantalla (−30° y +44°, histograma de orientación de bordes en la franja nítida);
  - el punto de fuga de la deriva, ≈ (2200, −930);
  - las velocidades en 9 zonas del cuadro (tabla de mediciones).
- **Grupos:** 170 por loop. Cada uno es un bloque (o un peine) más 0–2 piezas cerca: línea larga, columna de puntos, peine o bloque de luz. Vive entre 1.3 y 5.5 s, con fundidos de 0.15–0.4 s, y sus piezas se desfasan ±0.2 s.
- **Ritmo:**
  1. Se estima el brillo de cada grupo en pantalla: largo de líneas, puntos y área de cuadriláteros, por su color.
  2. Se reparten los inicios, de los grupos más brillantes a los más tenues, para que la suma del brillo vivo siga la curva medida del original (`ACT`, cada 10 cuadros).
- **Deriva y loop:**
  - cada pieza se mueve con `VEL · (local − vida/2)`, donde `local = (t − t0) mod DUR`;
  - fuera de su vida su brillo es 0.

  Así, t = DUR es idéntico a t = 0, sin fundido global.
- **Posproceso:**
  1. Desenfoque gaussiano separable cuyo sigma crece con la distancia a la franja nítida (y = 215 ± 22 px): 0.035 px por px hacia arriba, 0.04 hacia abajo.
  2. Resplandor leve a 1/4 de resolución.
  3. Fondo medido más el contenido con una compresión suave por canal hacia un techo (0.34, 0.36, 0.56), porque los picos del original no pasan de ≈ (87, 92, 165).
  4. Tramado de ±0.5/255.
- Las líneas de 1 px se aclaran en proporción al tamaño del cuadro (hasta ×2), para que a 1920×704 pesen lo mismo que a 1302×478.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8.0 s, 240 cuadros a 30 fps, 1302×478. Sin cuadros repetidos (el error entre cuadros consecutivos es parejo, 1.7–4.3). |
| Loop | Continuo: el cuadro 239 → 0 cambia como dos cuadros consecutivos (MSE 5). **No** es de ida y vuelta (el cuadro k no se parece al 240 − k) y **no** cierra con un fundido. |
| Fondo | rgb(7, 8, 39), el color más frecuente. |
| Colores (picos) | azul (61, 85, 162) · azul saturado (22, 81, 160) · lavanda (77, 82, 158) · naranja (76, 68, 48). Máximo L ≈ 86–96. |
| Brillo (cuadro t = 0) | media RGB (14.0, 18.7, 56.5), L p50 15, p90 43, p99 79. Réplica: (15.2, 19.6, 58.2), p50 18, p90 42, p99 68. |
| Deriva | Hacia abajo a la izquierda, ≈ 21 px/s en el centro, a 217°. Por la perspectiva, en px/s: arriba (−17, 10) · centro (−17, 13) · abajo a la izquierda (−23, 17) · a la derecha (−10, 13). Réplica: (−19, 10) · (−17, 13) · (−23, 15) · (−13, 13). |
| Ejes del piso | Bordes a +40–45° y a 145–150° (−30°). |
| Foco | Nitidez máxima en y ≈ 180–260; cae a ≈ 1/4 en y ≈ 140 y 300 y a ≈ 1/10 cerca de los bordes. Igual en todo el ancho. |
| Ritmo | Brillo del contenido (media − fondo): 11–13 en 0–2 s, mínimo ≈ 8.5 en 3.5–4 s y ≈ 10–11 en 5.5–8 s. Las piezas aparecen y desaparecen en ≈ 0.1–0.4 s; hay menos cambios hacia 3.5–4.5 s. Réplica (cada 0.5 s): 13.0 15.3 14.7 12.5 11.1 10.1 8.4 8.8 8.6 8.4 9.0 11.7 11.6 11.9 12.9 12.3. |

## Cómo usarlo

```bash
cd marketing/insurance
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
| `dim` | 1 | Intensidad del contenido |
| `density` | 1 | Multiplica la cantidad de grupos |
| `clusters` | 170 | Grupos por loop |
| `rhythm` | 1.3 | Fuerza del ritmo medido (0 = brillo parejo en todo el loop) |
| `orange` | 1 | Cantidad de naranja |
| `blur` | 1 | Intensidad de la profundidad de campo (0 = todo nítido) |
| `focus` | 215 | Altura de la franja nítida (px de la referencia) |
| `band` | 22 | Media altura de la franja nítida (px) |
| `bloom` | 1 | Resplandor |
| `speed` | 21 | Velocidad de la deriva en el centro (px/s) |
| `dir` | 217 | Dirección de la deriva en pantalla (grados, y hacia arriba) |
| `fov`, `pitch`, `yaw` | 22, 48, 38 | Cámara (grados) |
| `seed` | 11 | Semilla del azar (otra ciudad) |
| `dur` | 8 | Duración del loop (s) |
| `x3` | — | Vista aclarada, como `ref/*-x3.png` |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Composición puntual:** la ciudad es procedural. Los tipos de pieza, la escala, los ángulos, la densidad y el ritmo coinciden con el original, pero cada segundo no repite el mismo arreglo de piezas: por ejemplo, no está el gran bloque rayado del centro en t = 0.
- **Primer plano desenfocado:** en el original, la zona de abajo se ve como trazos claros alargados y más contrastados, con manchas azules saturadas. En la réplica es algo más uniforme y apagada.
- **Naranja:** en el original suele ser un resplandor desenfocado más vivo (arriba a la izquierda y abajo a la derecha). En la réplica aparece más como líneas y rayados finos, y su cantidad varía según el segundo: 0.2–1.6 % de píxeles naranjas, contra 0.3–2.3 % en el original.
- **p99 algo más bajo** (62–68 contra 72–79): hay menos núcleos muy brillantes. La mediana queda apenas más alta (16–18 contra 14–16).
- **Profundidad de campo:** depende de la altura en pantalla, no de la profundidad real. Una pieza alta lejos del foco se desenfoca según su altura en pantalla.
- **Perspectiva:** la diferencia de velocidad entre izquierda y derecha es un poco menor que en el original: −13 contra −10 px/s a la derecha.
