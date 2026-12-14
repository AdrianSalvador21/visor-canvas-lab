# Portal de humo con oleada de anillos, loop de 8 s

Réplica del banner *Product Design Methodology* (video original de 8 s, 1302×478, 30 fps, 240 cuadros; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x2`).

Un **portal circular** ocupa el centro: centro ≈ (648, 240) y radio del borde ≈ 404 px, así que se sale del cuadro por arriba y por abajo. Alrededor del borde hay un **anillo de humo azul lavanda**, con filamentos que se mueven despacio y **chispas eléctricas** a media altura, donde llegan los circuitos.

- **Oleada de anillos:** una vez por tramo, el anillo viejo se despega y sale hacia afuera. Lo sigue un anillo intermedio, y desde adentro del disco nace un borde nuevo que se frena junto al borde. Durante la oleada se ven 2–3 anillos nítidos concéntricos; después el humo se rehace.
- **Circuitos:** trazos horizontales con escalones a 45° entran del borde hacia el centro (tenues) y salen hacia los costados del cuadro (más brillantes). Hacia el final del tramo, en los costados se dibujan **trazos brillantes**: pedazos sueltos, corchetes y líneas largas con un pico. El costado izquierdo es el derecho girado 180°.
- **Dentro del disco:** un centro azul más claro, la **red de líneas de una esfera** que gira despacio hacia la derecha y **partículas** que titilan.

El original es un **loop de ida y vuelta** (boomerang): el cuadro k es casi igual al 238 − k. La réplica avanza 4 s y retrocede 4 s, así que la oleada sale de 1 a 2.6 s y vuelve a entrar, al revés, de 5.4 a 7 s.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Fondo, humo, anillos, red de la esfera y circuitos en un shader de pantalla completa** (Three.js). Se dibuja a **media resolución** y la GPU lo escala con filtrado lineal. Así sale la suavidad del original sin desenfoques caros.
- **Humo:** isolíneas de un ruido simplex deformado, en coordenadas polares alrededor del borde. El radio cambia más rápido que el ángulo, así que los filamentos corren a lo largo del anillo. Encima van:
  - un relleno tenue;
  - mechones grandes con huecos;
  - un borde de afuera con lóbulos que cambian despacio.
- **Oleada:** con u = tiempo del tramo de ida (0…4 s):
  - el humo viejo y su anillo brillante **A** se van hacia afuera (~145–165 px/s);
  - el anillo intermedio **B** sale de r ≈ 410 a ~190 px/s;
  - el borde nuevo **C** nace en r ≈ 348 y avanza a ~100–125 px/s hasta r ≈ 482;
  - el humo nuevo aparece entre u = 2.05 y 3.0.

  Al comienzo del tramo, la cola de la oleada anterior es un anillo en r ≈ 538 que sale a 190 px/s y un borde brillante en r ≈ 460 que se apaga.
- **Red de la esfera:** Voronoi sobre una esfera de radio 430 px con 46 semillas (Fibonacci con jitter). Gira en torno al eje vertical a 0.1 rad/s (≈ 40 px/s en el centro, medido).
- **Circuitos:** canvas 2D dibujado una sola vez, con trazos de adentro, trazos de afuera y glifos de los costados. Un segundo canvas guarda cuándo aparece y cuándo se va cada pedazo de glifo; las líneas largas se dibujan del borde del cuadro hacia adentro en 0.6 s.
- **Partículas:** 700 puntos gaussianos dentro de la esfera, con mezcla aditiva. Giran con la red y titilan.
- **Picos:** compresión suave del brillo del humo y los anillos, porque el original no pasa de luma ≈ 86.
- **Tiempo:** todo depende de u = 4 − |4 − t|. Vale 0 en t = 0 y en t = 8, así que el loop cierra sin costura. El azar lleva semilla (`mulberry32`) y el ruido es determinista.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8.0 s, 240 cuadros a 30 fps, 1302×478 |
| Loop | Ida y vuelta: PSNR cuadro 30 vs 208 = 46.4 dB, 100 vs 138 = 49.5 dB, 0 vs 239 = 48.5 dB (dos cuadros consecutivos: ~36 dB) |
| Geometría | Círculo, no elipse: en t = 2 el borde cruza x = 246/1050 en y = 239 y x = 318/978 en y = 10 y en y = 470 → centro (648, 240), r = 402. Anillos nítidos en r ≈ 402, 485 y 555. |
| Fondo | (7, 9, 36) |
| Disco | centro (8, 11, 61), desde r ≈ 200 hasta el borde (6, 10, 43) |
| Humo | mediana del anillo r 400–475: (30–33, 33–35, 91–93); lo más claro (52, 58, 129); máximo de la escena (72, 81, 156) |
| Chispas del borde | (52, 65, 152) |
| Circuitos | de afuera (36, 52, 133), de adentro (27, 31, 86) |
| Partículas | (47, 47, 105) |
| Ritmo (tramo de ida, u) | 0–0.6: sale el anillo de r ≈ 536 a ~190 px/s y se apaga el borde brillante de r ≈ 455 · 0.6–1.05: calma · 1.05–2.6: oleada (A 430 → 650, B 410 → 600, C 350 → 482) · 2.1–3: el humo se rehace · 2.3–4: glifos en los costados |
| Brillo medio de luma, original / réplica | t=0 19.7 / 20.4 · t=1 18.7 / 18.3 · t=2 22.7 / 21.5 · t=3 18.9 / 18.3 · t=4 18.5 / 18.1 |
| p99 de luma, original / réplica | 62–83 / 68–80 (los dos más altos en la oleada) |

No es el mismo video que *Product Design* (bokeh y líneas naranja/azul) ni que ninguna otra réplica: el primer cuadro da como mucho 26.9 dB de PSNR contra los demás originales.

## Cómo usarlo

```bash
cd marketing/product-design-methodology
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
node render.mjs --refsheet   # regenera ref/ref-sheet.png desde ../original/
```

`node_modules/` se copió de `../hex-grid` (three + puppeteer-core). Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido |
| `smoke` | 1 | Intensidad del humo |
| `rings` | 1 | 0 = sin oleada de anillos |
| `web` | 1 | Intensidad de la red de la esfera |
| `dots` | 1 | Cantidad de partículas (1 = 700) |
| `circuits` | 1 | Intensidad de los circuitos y glifos |
| `spin` | 0.1 | Giro de la esfera, en rad/s |
| `rt` | 0.5 | Resolución del shader respecto de la pantalla (más alto = más nítido) |
| `seed` | 7 | Semilla del azar (circuitos, glifos, red y partículas) |
| `x3` | — | Vista aclarada ×3 (como en los demás proyectos) |
| `t` | 0 | Instante inicial |

## Diferencias que siguen abiertas

- **Humo:** es ruido procedural, así que tiene menos volumen que el original. Le faltan los mechones largos que en el original salen del anillo hacia los costados y se cruzan; la textura es más pareja.
- **Anillos de la oleada:** son líneas más finas. En el original parecen tubos de humo, con filamentos entre A y B.
- **Chispas y circuitos de adentro:** las chispas son más tenues. Los trazos de adentro son rectos con escalones; en el original ondulan más y brillan más junto al borde.
- **Glifos de los costados:** formas y posiciones aproximadas, con el mismo momento y estilo. No son copia de los del original.
- **Disco:** la "lente" oscura del disco junto al borde es más débil que en el original. Las partículas son más chicas y menos agrupadas.
- **Brillo:** en la calma, el p99 queda unos 6–9 niveles por encima del original (68–71 contra 61–62).
