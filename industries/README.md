# Vuelo entre paneles HUD, loop de 8 s

Réplica del banner *Industries* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`).

**Qué es el original.** A simple vista parece una toma real muy difuminada, pero no lo es: es un **gráfico animado de interfaz HUD** (paneles de datos) visto a través de una **bruma azul muy fuerte**. Si se resta la mediana temporal del video y el resto se multiplica ×4, los elementos aparecen con nitidez (inventario abajo). Suben apenas 10–40 de luma sobre el fondo.

**El movimiento:** la cámara **vuela hacia adelante a velocidad constante** entre planos HUD paralelos a la pantalla, con un único punto de fuga en **(660, 240)**. Un plano a profundidad *z* (en segundos de viaje) se ve con escala 4 / *z*. Al pasar la cámara se agranda, se desenfoca y se apaga, y detrás aparece el siguiente.

Como es un HUD y no una foto, **no se usa el video ni cuadros del original como textura**. Cada elemento está dibujado en canvas 2D (fuente de píxeles, glifos de barras, arcos, curvas) en la posición, el tamaño y el color medidos sobre el original. El fondo es un degradado medido.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Inventario de elementos (medido sobre el original)

Las posiciones son en px del cuadro de 1302×478, en el instante en que se trazó cada grupo.

| Elemento | Cómo es en el original | Dónde y cuándo |
|---|---|---|
| **Patitas de componente** | Punto ámbar de 4 px con un tallo fino hacia arriba; debajo, separada, una pastilla redondeada ámbar de 8×11. Bajo algunas va una columna oscura con rayado horizontal gris y un glifo | Fila izquierda en y = 209 (x 107–253); fila derecha alta en y = 229 (paso 43 px desde x = 776); fila derecha baja en y = 391 (x 776–1214), en t = 0 |
| **Glifos de laberinto** | "≡", "⊐", "L", "S", "卍" hechos de barras de píxeles de 2–3 px, en ámbar o en rosa blanquecino (aporte ≈ +36, +29, +28) | Dentro de las columnas de las patitas |
| **Pilas de cápsulas** | Anillos redondeados apilados en vertical ("0000"), ámbar o rosa | x ≈ 1068 (t = 0), x ≈ 163 "1000" (t = 2), dentro de las cajas (t = 6) |
| **Lunas** | Anillos gruesos ámbar abiertos a la izquierda (grosor ≈ 0.5 del radio), de a cinco, con fondo oscuro | Grupo grande arriba a la derecha (860–960, 66–124; r ≈ 11) hasta t ≈ 1.4; grupo chico (410–475, 140–175) lejano, de t ≈ 4.5 a 2.5 |
| **Barras tipo ecualizador** | Grupos de 7 barras: barra apagada entera y su parte baja encendida lavanda, de alto variable, sobre un fondo oscuro (−10); texto gris debajo | Cuatro grupos grandes al centro (657–910, 213–247 en t = 0; crecen hasta t ≈ 4.5); cuatro chicos (245–470, 330–360 en t = 3.5) |
| **Formas de onda** | Rayitas verticales de 1.5 px cada ~4 px, crema (+32, +27, +23) o lavanda, en filas | Panel abajo a la izquierda (t = 0 a 4) y panel central (t = 5 a 7) |
| **Pestañas** | Columna de bloques crema de 32×16 apilados, con renglones | x 393–425 en t = 0; otra en x 443–468 en t = 6 |
| **Cajas de esquema** | Borde fino ámbar de rayas y puntos, texto de bloques rosa o ámbar en 1–3 renglones y un glifo grande ámbar a la derecha ("IOI", "5H", "IOH" o pastilla) | Cuatro columnas (x 95, 407, 718, 1031) en t = 6, unidas por cables; aparecen en t ≈ 3.5 |
| **Cables** | Curvas finas ámbar y lavanda: entre filas de patitas (verticales) y entre columnas de cajas (horizontales); dos largos cruzan de arriba abajo | t = 0 a la derecha, t = 5–8 a la izquierda |
| **Rótulos entre corchetes** | Corchetes ámbar con letras serif espaciadas. Hasta t ≈ 1.5 dicen `2JDO9E 2NK.I` y después `X7S6464ATZ.A` (son los mismos tres rótulos) | (505–636, 261–282), (598–704, 303–322) y (658–745, 180–193) en t = 0; pasan la cámara en t ≈ 3.9 |
| **Campanas** | Gaussianas rellenas rosa con borde más claro, de a varias, sobre una línea de base | Arriba al centro en t ≈ 1.2–2.7; a la izquierda en t ≈ 2.5–4.5; al centro-izquierda en t ≈ 6.5–8; una de contorno lavanda en t ≈ 6–4.5 |
| **Punto rosa** | Disco rosa de r ≈ 7.5 con anillo oscuro | (475, 258) en t = 0 → (240, 283) en t = 3 |
| **Texto denso** | Bloque de caracteres diminutos ámbar y lavanda | Arriba al centro (250–575, 0–122) en t = 0 |
| **Mancha cercana** | El glifo crema de una caja enorme y borroso al pasar la cámara | Izquierda (0–90, 180–300), t ≈ 7.9 a 0.2 |
| **Gráfico de líneas, estela ámbar, línea fija, grilla lejana** | Trazos con vida propia y grilla con zoom infinito (sin cambios) | Ver "Cómo está hecho" |

## Cómo se midió

- **Profundidad por bloques.** Para cada bloque de 16–24 px se buscó la escala (alrededor del punto de fuga) que lleva el cuadro *t* al *t* + 1/3 s. La tasa de crecimiento es 1/*z*, y su inversa baja **1 por segundo** (velocidad constante). Las familias de planos pasan la cámara en t = 3.6 (A), 5.9 (C) y 8.4 (B), y se repiten cada 8 s. Las imágenes `out/zt-*.png` colorean cada elemento según su familia.
- **Cuándo se ve cada grupo:** siguiendo la posición del mismo elemento en varios segundos (su distancia al punto de fuga crece como 1/*z*). Así se vio que el grupo chico de lunas está en *z* ≈ 11.6 en t = 0, que los rótulos están en un plano propio (*z* = 3.87 en t = 0) y cambian de texto, y que las barras chicas son la segunda instancia de C.
- **Forma, tamaño y color de cada elemento:** recortes ampliados ×3 a ×6 del cuadro menos la mediana, con una grilla de coordenadas cada 10 y 50 px (`out/gcrop.mjs`), en t = 0, 2, 3.5, 4 y 6. El aporte de color se midió con `out/px.mjs` (top 6 % de cada recuadro).
- **Fondo:** mediana temporal de 40 cuadros (quita lo que pasa), reducida a 217×80 y suavizada (`medir-fondo.mjs` → `fondo.js`).
- **Bruma:** p99 del aporte de los elementos en 13×4 zonas, promedio de t = 0…7, original contra réplica sin bruma (`?gain=0`). La tabla `GAIN` es la raíz del cociente: el cociente entero apagaba de más las pastillas de la derecha.
- **Brillo medio en el tiempo:** media RGB del original (suavizada a 7 cuadros) contra la réplica cada 0.25 s. La diferencia es la tabla `MEDIA`.
- **Cuadros:** el original repite un cuadro de cada 5 (24 distintos por segundo dentro de un video de 30). No es un boomerang y no cierra con fundido: el último cuadro empalma con el primero (35.5 dB).

## Cómo está hecho

Un shader de pantalla completa (Three.js), en px del cuadro de referencia:

- **Fondo** medido (`fondo.js`), interpolado.
- **14 capas** (`capas.js`). Cada capa tiene su familia (tiempo de paso *T*), su instante de referencia (*z* en que se trazó) y su **ventana de profundidad**: `[lejos apagado, lejos pleno, cerca pleno, cerca apagado]`. Cada una se dibuja una sola vez en canvas 2D con tres tintas sumables (R blanca-lavanda, G ámbar, B rosa) y, aparte, a 1/4 de resolución, el fondo oscuro de sus paneles. Todas se apilan en **dos atlas** (tintas y fondos), así el shader usa solo tres texturas.
- Cada capa se ve en dos instancias (*z* y *z* + 8), con niebla con la distancia y desenfoque al acercarse (nivel de mipmap + 4 muestras).
- **Bruma** por zonas (`GAIN`) sobre las tintas; los fondos de panel restan hasta `(9, 10, 13)`.
- **Grilla lejana** con zoom infinito, la **línea vertical fija** en x = 650.5 y dos **trazos con vida propia** (el gráfico de líneas azul que se vuelve estela diagonal y una estela ámbar), con posiciones medidas cada 0.5 s.
- **Color sin gestión** (`ColorManagement` apagado, salida lineal) y tramado de ±0.5/255.
- **Loop:** todo depende de *t* mód 8. Como el original, repite un cuadro de cada 5.

| Capa | Familia (*T*) | Trazada en | Se ve | Contenido |
|---|---|---|---|---|
| `A` | 3.6 | t = 0 (*z* 3.6) | siempre, se apaga en *z* 0.75 → 0.35 | patitas, columnas, glifos, cables, texto denso |
| `Ar`, `Ar2` | 3.87 | t = 0 | `Ar` hasta *z* 2.4; `Ar2` de 2.4 a 0.45 | rótulos `2JDO9E 2NK.I` / `X7S6464ATZ.A` |
| `Am` | 3.6 | *z* 11.6 | *z* 14.5 → 8.6 | grupo chico de lunas |
| `Ab`, `Ac` | 3.6 | *z* 8.1 / 11.6 | 9.7 → 7.3 / hasta 6.4 | campanas rosas / campana de contorno |
| `C` | 5.9 | t = 2 (*z* 3.9) | se apaga en 2.7 → 1.7 | patitas blancas, cápsulas "1000", punto rosa |
| `Cb`, `Cc` | 5.9 | *z* 3.9 / 6.9 | 4.9 → 3.1 / 7.9 → 5.9 | campanas rosas |
| `Cf` | 5.9 | *z* 10.4 | 15.5 → 9.0 | barras chicas |
| `Bf` | 8.4 | t = 0 (*z* 8.4) | se apaga en 4.9 → 3.9 | barras grandes, ondas, pestañas |
| `Bm` | 8.4 | t = 0 | se apaga en 7.3 → 6.8 | grupo grande de lunas |
| `Bn` | 8.4 | t = 6 (*z* 2.4) | aparece en 5.0 → 3.9, se apaga en 0.8 → 0.25 | cajas, cables, patitas, ondas centrales |
| `Bx` | 8.4 | *z* 0.4 | 0.95 → 0.12 | mancha crema del primer plano |

## Mediciones del original

| Qué | Valor |
|---|---|
| Fondo (mediana) | de `rgb(9, 24, 58)` abajo a la izquierda a `rgb(58, 74, 120)` en la zona clara a la derecha del centro |
| Aporte de los elementos | pastillas ámbar ≈ `(+36, +26, +7)`; lunas `(+20, +13, −5)`; rosa blanquecino `(+36, +29, +28)`; crema `(+32, +27, +23)`; punto rosa `(+47, +35, +38)`; fondo de las barras `−10` |
| Línea fija | x = 650.5, ~3 px, `+4` sobre el fondo |
| Movimiento | vuelo hacia adelante, punto de fuga (660, 240), 1/*z* baja 1 por segundo |
| Cuadros | 24 distintos por segundo (uno repetido de cada 5) |

**Réplica contra original** (1302×478, mismos instantes):

| t | media original | media réplica | p99 orig. / répl. |
|---|---|---|---|
| 0 | (41.0, 61.6, 104.9) | (41.1, 61.7, 105.1) | 83 / 85 |
| 2 | (39.5, 60.5, 105.1) | (39.6, 60.7, 105.3) | 83 / 88 |
| 4 | (38.4, 59.8, 104.5) | (38.5, 59.9, 104.7) | 81 / 82 |
| 6 | (39.9, 60.5, 104.2) | (40.0, 60.6, 104.2) | 83 / 84 |

Loop: `PSNR t=0 vs t=8 … inf`; entre el último cuadro y el primero, 37.0 dB (original: 35.5 dB).

## Diferencias que siguen abiertas

- Los elementos tienen la forma, el color y el lugar del original, pero **no son copia píxel a píxel**: los textos de las cajas y del bloque denso son caracteres al azar, y los glifos de laberinto son una familia de ~10 formas que se parecen a los del original, pero no son exactamente esos.
- En el original muchos elementos **se arman y se desarman** con animaciones propias del HUD. Aquí solo se modela por ventanas de profundidad (aparecen y se apagan con un fundido), no el armado letra por letra.
- Las cajas de la réplica se leen un poco más nítidas y con el glifo grande más "tipográfico" que en el original, que está más desenfocado.
- El grupo grande de lunas es algo más fino y menos difuso que en el original.
- El pasaje cercano de la familia A (manchas ámbar enormes a la derecha en t ≈ 3) queda más tenue que en el original.
- Las campanas de t ≈ 2–3 dan un p99 algo alto (88 contra 83).
- Hay elementos menores del original que no se trazaron (algunas columnas de rayitas arriba a la derecha y manchas borrosas arriba a la izquierda en t = 0).

## Cómo usarlo

```bash
cd marketing/industries
npm install            # o copiar node_modules de ../hex-grid
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck

# volver a medir el fondo a partir del video original
node medir-fondo.mjs "C:/ruta/Banner Industries.mp4"
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1.2 | Intensidad de los elementos HUD sobre el fondo |
| `far` | 0.55 | Brillo de los planos lejanos (niebla) |
| `near` | 1 | Desenfoque de los planos que pasan la cámara |
| `shadow` | 1 | Fondo oscuro detrás de los paneles (0 = sin fondo) |
| `gain` | 1 | Tabla de bruma medida (0 = misma intensidad en todo el cuadro) |
| `grid` | 1 | Grilla lejana con zoom infinito |
| `streak` | 1 | Gráfico de líneas azul y estela ámbar |
| `media` | 1 | Corrección medida del brillo medio en el tiempo |
| `step` | 1 | 0 = movimiento continuo, sin repetir cuadros |
| `seed` | 7 | Semilla de los textos al azar, los rayados y los cables |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo con `requestAnimationFrame` |

Archivos: `composition.html` (la réplica), `capas.js` (las capas y sus elementos), `fondo.js` (fondo medido, generado por `medir-fondo.mjs`). `out/` y `node_modules/` no se versionan.
