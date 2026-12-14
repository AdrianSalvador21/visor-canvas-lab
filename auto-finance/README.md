# Autopistas de noche, loop de 8 s

Réplica del banner *Auto Finance* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`). Es una toma aérea nocturna, con cámara fija, de un cruce de autopistas teñido de morado y azul:
- cuatro viaductos horizontales (A, B, C, D);
- debajo, una autopista baja vertical (x ≈ 495–960), apenas inclinada (sus carriles avanzan dx/dy = −0.15), que se ve arriba, abajo y en los huecos entre viaductos; bajo el borde de cada viaducto cuelgan charcos de luz azul;
- rampas curvas: arriba a la izquierda (dos, se funden con A), abajo a la derecha (una oscura que sale de D y una rosada a nivel), un camino curvo arriba a la derecha;
- edificios y árboles arriba, en el centro y a la derecha.

Encima pasan **estelas de luz de autos** (exposición larga): líneas finas nítidas, de a 1, 2 o 3 en paralelo, y manchas suaves azules. Cada estela **destella 1–3 cuadros** mientras avanza muy rápido. Van hacia la derecha en A y B, hacia la izquierda en C y D, y en vertical por la autopista baja.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Imagen fija en canvas 2D**, pintada una sola vez a 2× (2604×956) y en dos capas, para que los viaductos tapen las estelas de abajo:
  - *abajo* (opaca): suelo, árboles (tres octavas de ruido a baja resolución, escaladas con filtrado lineal), autopista baja (ver abajo), carriles curvos de arriba, edificios y caminos a nivel;
  - *arriba* (con transparencia): los viaductos y las rampas elevadas, con su asfalto, charcos de luz rosada de las farolas (con barridos horizontales), guiones de carril, bordes claros y las farolas azules entre B y C.
  La geometría (bordes de cada vía) está medida en la mediana de todos los cuadros del original (`ref/ref-mediana.png`, que es la imagen sin autos).
- **Franja superior (y 0–142, hasta el viaducto A).** Antes eran bandas lavanda lisas con bordes duros, techos como rectángulos planos y árboles hechos con puntitos. Ahora es la **mediana temporal del original** (la imagen sin autos) incrustada como WebP (calidad 92, 16.5 KB; error medio 1.6/255 contra la mediana). Antes de guardarla se invierte la compresión de luces del pase final (`knee`/`slope`), para que salga con el brillo medido. Se dibuja en las dos capas:
  - *abajo*: toda la franja, hasta 3 px bajo el borde superior de A. Ahí quedan los caminos curvos de la derecha (asfalto, carriles, marcas, barreras), los techos, los árboles, el arco de la derecha y la autopista baja de arriba;
  - *arriba*: recortada al contorno de las rampas R1 y R2, para que tapen las estelas que pasan por debajo. Su relleno procedural se recorre con opacidad 0, para no mover el azar del resto de los viaductos. El borde claro de A se corta entre x 535 y 690, donde A se funde con R2 sin borde en el original.
  - Estelas encima de la franja: 10 carriles nuevos en los caminos de arriba a la derecha, trazados sobre el máximo temporal del original (cuatro casi rectos junto al edificio y dos curvas de tres carriles; la segunda termina bajo el techo). El trayecto del arco de la derecha se corrigió y deja pasar 1 de cada 4 estelas (`keep: 4`). Las rampas R1 y R2 tienen dos trayectos extra con `gain` 0.6.
- **Autopista baja (los caminos verticales).** Antes eran columnas azules rectas de ancho fijo (un "código de barras"), y se veían planas. Ahora:
  - se trabaja en coordenadas inclinadas `u = x + 0.15·(y − 250)`, porque los carriles del original no son verticales: la inclinación se midió por correlación de perfiles en 6 franjas (−0.143 a −0.160);
  - el color de fondo sale de `LOW`: perfiles de la mediana del original en 33 filas, cada 3 px de `u` (base64 en el HTML). Las filas se apiñan junto al borde de cada viaducto, donde nacen los charcos, y entre filas se interpola. Esto da los charcos con su forma real (brillan en el borde del viaducto y caen en ~10–15 px), los separadores oscuros, los árboles de los huecos y el suelo morado oscuro entre charcos. La imagen es de 191×478 y la GPU/canvas la escala con filtrado lineal;
  - encima, textura de exposición larga a lo largo de los carriles: 420 barridos claros u oscuros de 1–6 px de ancho, el "goteo" de cada charco (lenguas azules que se estiran en el sentido de los carriles) y guiones de carril que solo se ven donde hay luz;
  - el borde derecho se funde con los árboles entre x 935 y 985.
- **Estelas de la autopista baja:** 20 carriles (`LOW_LANES`, centros medidos en el máximo temporal del original), inclinados como la vía. Los de u ≥ 750 se curvan arriba hacia los caminos de la derecha. Son sobre todo manchas azules anchas (desenfoque de movimiento, color `COLV` = exceso medido (3,20,46)) y pocos pares de líneas nítidas, más tenues que en los viaductos. En los huecos entre viaductos se atenúan al 25 %, porque en el original casi no se notan sobre los charcos. `VRATE` (1.7) fija cuántas estelas hay por carril.
- **Estelas:** 44 trayectos (12 en viaductos y rampas, 20 carriles de la autopista baja, 10 de los caminos de arriba a la derecha y 2 extra en las rampas R1 y R2) (polilíneas suavizadas con Catmull-Rom), cada uno con sus carriles, sentido, velocidad y capa. Cada estela es un evento con inicio, vida, punto de partida, largo y color propios. Se dibuja como una tira de 10 tramos que sigue la curva, con un shader de mezcla aditiva: las líneas nítidas son 1–3 perfiles gaussianos de ~1.3 px y la mancha, un perfil ancho.
- **Movimiento a saltos:** el original avanza a ~20 cuadros distintos por segundo (tiene cuadros repetidos). Las estelas se cuantizan a `step` = 20 cuadros/s.
- **Ritmo:** la cantidad de estelas sigue una tabla de 32 valores (uno cada 0.25 s), medida en el original. Cada evento candidato se acepta según el valor de la tabla en su instante.
- **Pase final:** el original tiene las luces comprimidas: su luminancia máxima es ~90, aunque una estela cruce una farola, como una foto bajo un velo oscuro. La escena se dibuja en un render target y un pase de pantalla completa comprime la luminancia por encima de `knee` (pendiente `slope`), conservando el tono. Ahí se agrega el tramado.
- **Loop:** cada evento usa tiempo local `mod DUR`, y su vida (≤ 0.15 s) es mucho menor que el loop. `t = 8` da el mismo cuadro que `t = 0`.

## Mediciones del original

- **Fondo** (suelo en sombra): `rgb(7,9,34)`. Media del cuadro ≈ (20.5, 18.0, 54), luminancia p50 ≈ 15, p99 ≈ 70, máximo ≈ 90.
- **Colores:**
  - asfalto (20,13,46);
  - charcos rosados de las farolas hasta (71,51,144), alineados en columnas en x ≈ 300, 650 y 1000;
  - azul de la autopista baja (7,53,126), en carriles de ~30–40 px;
  - farolas azules (43,57,149), cada ~62.5 px sobre y = 246;
  - estelas: cian-azul (15,36,96)–(45,62,136), pervinca (37,39,106) y lavanda (52,38,115); máximo (80,74,178).
- **Velocidad** (correlación entre cuadros a 3–6 cuadros de distancia):
  - A y B: ~1700–2200 px/s hacia la derecha;
  - C: ~2200 px/s hacia la izquierda;
  - D: ~3000 px/s hacia la izquierda.

  Cada estela es visible 1–3 cuadros distintos.
- **Autopista baja** (mediana; réplica sin estelas entre paréntesis):
  - suelo arriba a la izquierda (x 505–700, y 0–85): (13.1, 12.0, 40.8) (13.3, 12.3, 41.5);
  - charcos: pico ≈ (8, 53, 127), con zonas blanquecinas hasta (71, 74, 155); hueco A–B (17.7, 43.2, 106) (18.5, 44.1, 109); hueco C–D (13.2, 37.4, 93.8) (13.6, 37.7, 94.4); charcos bajo D, y 392–420 (11.3, 25.0, 69.5) (11.8, 24.9, 69.4);
  - caída del charco bajo D: azul 125–130 en el borde, ~55 a 25 px y ~45 a 40 px;
  - estelas verticales (píxeles que superan la mediana en > 25 de azul, por cuadro): arriba 617 contra 604 de la réplica; abajo 592 contra 588; huecos A–B 56 contra 24 y C–D 22 contra 43. Exceso medio (3, 20, 46) contra (5, 22, 51); se ven 1–2 cuadros y miden 30–120 px.
- **Franja superior** (píxeles de estela por cuadro que superan la imagen fija en > 25 de azul, 40 cuadros; original / réplica): rampas R1 y R2 1607 / 1583 (exceso medio 52 / 60); autopista baja de arriba 710 / 761; caminos de arriba a la derecha 730 / 872; arco de la derecha 53 / 62. Media de la franja (y < 110) en t = 4: (24.5, 20.3, 57.9) / (24.5, 20.5, 56.8); p99 de luminancia 71.2 / 70.7.
- **Ritmo:** la cantidad de estelas oscila con un período de ~1.3–1.5 s:
  - bajas en 0.5, 2.0, 3.7, 4.7 y 6.1 s;
  - altas en 1.6, 2.6, 4.0, 5.2, 6.7 y 7.6 s.

  El final del loop original es más denso que el comienzo.
- **Réplica contra original:**
  - a 1302×478, en t = 4: media (20.8,18.7,55.5) contra (20.6,18.3,55.0), p50 16.5 contra 15.6, p99 68.4 contra 70.3, máximo 90 contra 91;
  - estelas: ~10 000 px por cuadro que superan la imagen fija en más de 30 en el azul (original: 10 600), y su ritmo en 32 instantes sigue la tabla medida.

## Diferencias que siguen abiertas

- Autopista baja: el fondo es fiel en color y forma a escala gruesa (perfiles cada 3 px, 33 filas), pero es más suave que el original: los guiones de carril, las flechas pintadas (chevrons) bajo D y los bordes de los separadores se ven menos nítidos. Entre filas medidas (arriba a la izquierda, y 6–70) el suelo se interpola, y la textura procedural no copia la del original.
- Las estelas verticales cuadran en cantidad y color medio, pero sus líneas nítidas son menos frecuentes y algo más uniformes que en el original.
- Franja superior: el fondo es la mediana, así que es fiel en todo lo fijo. Pero no tiene los restos de estelas que el original deja en cada cuadro (exposición larga), y en movimiento se ve algo más quieta que el video. Sus estelas son las del modelo: en las rampas son líneas largas y nítidas, y en el original son más cortas, con un halo azul más marcado.
- El viaducto A (y 112–170) sigue siendo procedural y en su borde superior se junta con la franja medida.
- Las estelas de los carriles de la autopista baja con u ≥ 750 empiezan ahora bajo el viaducto A (antes se curvaban arriba), así que las de abajo cambiaron de lugar, con la misma cantidad.

## Cómo usarlo

```bash
cd marketing/auto-finance
npm install            # o copiar node_modules de ../hex-grid
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png; aclarada: ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `cars` | 1 | Cantidad de estelas (0 = solo la imagen fija) |
| `dim` | 1 | Intensidad de las estelas |
| `step` | 20 | Cuadros por segundo del movimiento de las estelas (0 = continuo) |
| `bright` | 1 | Brillo de la imagen fija (respecto del fondo) |
| `plate` | 1 | 0 = sin imagen fija (solo estelas, para revisarlas) |
| `knee` | 66 | Luminancia (0–255) desde la que se comprimen las luces |
| `slope` | 0.22 | Pendiente de la compresión por encima de `knee` |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 7 | Semilla del azar (otras estelas y otra textura de árboles) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
