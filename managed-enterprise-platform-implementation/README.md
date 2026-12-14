# Circuito en espejo, loop de 8 s

Réplica del banner *Managed Enterprise Platform Implementation* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`).

**Un circuito de bloques violeta sobre azul noche.** Hay barras verticales angostas entre "rieles" horizontales y tramos cortos pegados a esos rieles. Se unen en T, cruces, L y peines con las esquinas redondeadas.
- De cada figura se dibuja **solo el contorno** (trazo de ~1–2 px), en dos intensidades: contornos claros y tenues superpuestos.
- Algunas piezas **se encienden**: quedan rellenas de lavanda con un halo violeta.
- Las piezas **aparecen y desaparecen de golpe**, en racimos que crecen y se encogen.
- El dibujo entero **se repite cada 2 s**: el original es un ciclo de 2 s repetido 4 veces.
- Todo tiene **simetría de espejo** en dos ejes verticales.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Mediciones del original

- **Ciclo:** el cuadro t es casi idéntico al t + 2 s (diferencia media 1.6/255, solo compresión). Entre 0 y 2 s, la diferencia con el cuadro 0 crece en forma pareja hasta ~9.5/255 en t = 1 s y vuelve a 0 en t = 2 s. No es ida y vuelta (t ≠ 2 − t), no hay fundido ni cortes, y todos los cuadros son distintos (30 fps efectivos).
- **Espejo:** ejes verticales en x = 300.5 y x = 1000.5 (error de espejo ~2/255 contra ~14 en el resto). Solo la franja de 700 px entre los dos ejes es distinta; lo demás es su reflejo.
- **Rejilla:**
  - columnas cada 35 px, con centros en x = 300.5 + 35k; las barras verticales miden 9 px de ancho (bordes a ±4.5);
  - rieles cada 70 px, en y = 29 + 70k; los tramos horizontales miden 9 px de alto, arriba o abajo del riel;
  - cortes intermedios a ±7 y ±21 px en x y a +13, +27, +42 y +56 px en y.
- **Colores:**
  - fondo `rgb(10,11,43)` abajo a `rgb(12,12,51)` arriba (percentil 20 por bloques);
  - contorno claro con pico `rgb(80,71,138)`;
  - relleno de las encendidas `rgb(73,75,120)`, con borde `rgb(87,76,143)` y halo `rgb(37,16,112)` a ~10 px;
  - máximo del cuadro `rgb(101,88,170)`.
- **Brillo:** canal azul con media 55–57, p50 50 y p99 128–133; luminancia media ~17.

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js). Primero pliega x en espejo y lleva cada píxel a la franja única de 700 px.
- **Sitios:** alrededor de cada píxel recorre los "sitios" posibles: nodos de cruce, medios tramos horizontales pegados al riel y tres tramos de barra vertical por banda. Une con distancias con signo los que están prendidos y dibuja el contorno de esa unión. Hay tres capas independientes: contornos claros, contornos tenues y piezas encendidas (estas solo sobre nodos ya prendidos en la capa clara).
- **Tiempo:** cada sitio se prende **una vez por ciclo**. Arranca en su fase y dura una fracción del ciclo (`duty`).
  - La fase combina un campo suave en el espacio (las piezas vecinas aparecen casi juntas), un azar por bloque de 3 columnas × 1 banda (uniforme, para que la densidad no oscile) y un azar propio pequeño.
  - Solo existe ~58 % de los sitios, por bloques de 35 px. Así las piezas viven mucho, como en el original.
  - Con esto, la diferencia con el cuadro inicial crece en forma pareja hasta la mitad del ciclo y vuelve: 1.7/255 a 0.1 s y ~10 a 1 s, contra 1.6 y 9.5 en el original.
- **Loop:** 8 s = 4 ciclos exactos de 2 s, así que t = 8 es idéntico a t = 0.
- La intensidad del contorno claro varía por zonas, y parte del trazo se corta en celdas de 14 px (contornos abiertos, como en el original).

## Cómo usarlo

```bash
cd marketing/managed-enterprise-platform-implementation
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido (menos de 1 = más apagado) |
| `density` | 1 | Cantidad de piezas prendidas (escala la fracción del ciclo que vive cada pieza) |
| `lit` | 1 | Cantidad de piezas encendidas (relleno + halo) |
| `glow` | 1 | Intensidad del halo de las encendidas |
| `mirror` | 1 | 0 = sin espejo (toda la imagen distinta) |
| `cycle` | 2 | Período del dibujo en segundos |
| `dur` | 8 | Duración del loop; debe ser múltiplo de `cycle` |
| `seed` | 7 | Semilla del azar (otro dibujo) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
