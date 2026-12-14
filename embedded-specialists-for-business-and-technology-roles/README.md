# Racks en bokeh, loop de 8 s

Réplica del banner *Embedded Specialists For Business And Technology Roles* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3` porque el original es muy oscuro). Es la toma **muy desenfocada** de dos racks de servidores, uno a cada lado del cuadro, con el centro vacío y oscuro para el texto:
- dos **bandas verticales curvas** (los parantes de los racks): la izquierda en x ≈ 310, tenue; la derecha en x ≈ 995–1035, más clara y con forma de "(";
- **huecos oscuros** (las bocas de los racks) a la izquierda abajo y a la derecha arriba;
- dos **barras de LED** horizontales (izquierda en y ≈ 158, x ≈ 0–420; derecha en y ≈ 304, x ≈ 880–1300), de bordes nítidos y color más blanco que el resto;
- **bokeh hexagonal**: las luces de los equipos, desenfocadas, se ven como hexágonos de lados planos arriba y abajo, de a dos superpuestos (corridos ~14 px). Los más nítidos: arriba a la derecha (1241, 77) y abajo a la izquierda (99, 381);
- un **resplandor** azul-cian en los costados, más fuerte arriba a la izquierda y abajo a la derecha.

**La cámara está quieta.** Lo que se mueve es el titileo: tramos de las barras que se prenden y se apagan, bokeh que aparecen y desaparecen, y dos destellos diagonales (arriba a la derecha y abajo a la izquierda) que crecen hacia t ≈ 1.5 s.

**El original es un boomerang:** avanza 4 s y vuelve al revés (el cuadro `t` es igual al `8 − t`: PSNR ≈ 46 dB, lo mismo que entre cuadros consecutivos). Además **repite un cuadro de cada 6** (25 cuadros distintos por segundo dentro de un video de 30). La réplica hace las dos cosas.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

Un solo shader de pantalla completa. Todo se calcula en px del cuadro de referencia y como **exceso de azul** sobre el fondo (azul 41); el color sale al final de una tabla medida.

- **Base fija** (`modelo.mjs`, repetida en GLSL): degradado de arriba, las dos bandas curvas y el hueco oscuro del rack izquierdo. Es una cota inferior de la imagen.
- **Barras de LED:** franjas de bordes nítidos (medio alto 21 px). Su intensidad a lo largo de x se midió cada 5 px y cada 2 cuadros, así que cada tramo se prende y se apaga cuando lo hace en el original.
- **Bokeh nítidos:** 10 hexágonos dobles (radio 22–26 px) en las posiciones medidas, cada uno con su encendido medido (núcleo menos el anillo de alrededor).
- **Resplandor:** una rejilla de 112 × 43 gaussianas (cada 12 px, σ = 7.5 px, con signo) cuyas amplitudes se ajustaron al original por mínimos cuadrados, cada 2 cuadros. Reproduce el brillo desenfocado, los destellos diagonales y su ritmo.
- **Textura de bokeh:** el resplandor se multiplica por un patrón fijo de hexágonos dobles suaves (con semilla), sin cambiar su brillo medio, para que no quede liso.
- **Color:** tabla medida azul → (r, g) sobre todos los píxeles de la ida (más cian cuanto más claro). Las barras y los bokeh nítidos son más blancos que el resplandor con el mismo azul: su aporte usa los cocientes medidos r/b = 0.49, g/b = 0.79 (barras) y 0.21, 0.71 (bokeh). Sin gestión de color; tramado de ±0.5/255.
- **Tiempo:** las 61 muestras (0 a 4 s, cada 2 cuadros) se interpolan. `τ(t)` es el cuadro de 30 fps de la ida (de 0 a 4 s y de vuelta), con el mismo cuadro repetido que el original: a la ida el 6k en el 6k + 1, y a la vuelta el 6k + 4 en el 6k + 5. Como `τ(8) = τ(0)`, el loop cierra sin costura por construcción.

Las amplitudes están en `medidas.js` (≈ 400 KB, en base64), que genera `medir.mjs` a partir del video original (`npm run medir`; tarda ~45 s).

## Mediciones del original

| Qué | Valor |
|---|---|
| Fondo (centro y abajo) | `rgb(8, 12, 41)`; arriba al centro sube hasta `(10, 16, 56)` en y = 0 |
| Barras de LED | hasta ≈ `(24, 53, 106)`; bordes nítidos, 42–44 px de alto |
| Bokeh nítido (arriba a la derecha) | ≈ `(18, 39, 85)` en el núcleo doble |
| Resplandor más claro (arriba a la izquierda) | ≈ `(31, 77, 134)` |
| Tabla de color (azul: r, g) | 41: 8, 12 · 60: 8, 20 · 80: 10, 31 · 100: 13, 43 · 120: 19, 55 · 135: 29, 72 |
| Brillo del cuadro completo | media de `(9.0, 18.7, 53.8)` (t = 0) a `(9.8, 22.5, 61.6)` (t = 2 y 4); luma p50 16, p99 55–67, máx. 77–82 |
| Movimiento | cámara quieta: nada se desplaza (tiras de tiempo de 0.2 s en `out/`) |
| Ritmo (ida) | barras: bajan a 0.4–0.7 s, suben a 1.2 s, bajan a 1.7 s, altas de 2.1 a 2.7 s, bajan a 3.0–3.3 s, máximas en 4 s · destellos diagonales: suben de 0.6 a 1.5 s y se apagan hacia 2.8 s · bokeh de arriba a la derecha: prendido hasta 0.5 s, apagado de 0.6 a 1.3 s, prendido de 1.5 a 2.6 s, apagado de 2.8 a 3.9 s · el brillo medio tiene máximos en 2, 4 y 6 s |
| Cuadros | boomerang alrededor de t = 4 s; 1 cuadro repetido de cada 6 |

**Réplica contra original** (1302×478):
- t = 0: media `(8.9, 17.9, 53.8)` contra `(9.0, 18.7, 53.8)`, p99 52 contra 55, máx. 77 contra 77;
- t = 2: media `(9.9, 22.2, 61.5)` contra `(9.8, 22.5, 61.6)`, p99 68 contra 67, máx. 84 contra 82;
- t = 4: media `(9.9, 22.3, 61.6)` contra `(9.9, 22.5, 61.6)`, p99 67 contra 64, máx. 88 contra 80;
- por bloques de 100×60 px, la diferencia de azul es de 0 a ±3 casi en todo el cuadro (hasta ±8 en el borde izquierdo de arriba);
- en 21 instantes de la ida (cada 0.2 s), las 10 regiones medidas (barras, destellos, bokeh, costados) siguen al original con ±1–2 de azul; el bokeh blanco del borde izquierdo (40, 190) queda 5–8 por debajo.

## Cómo usarlo

```bash
cd marketing/embedded-specialists-for-business-and-technology-roles
npm install            # o copiar node_modules de ../hex-grid
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (aclarar ambos con el mismo lutrgb de ref/*-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de las luces sobre el fondo (más alto = más vivo) |
| `step` | 1 | 1 = repite un cuadro de cada 6 como el original; 0 = movimiento continuo |
| `tex` | 0.15 | Grano de bokeh del resplandor (0 = liso) |
| `seed` | 11 | Semilla de la textura de bokeh |
| `glow` | 1 | 0 = sin el resplandor (para revisar las otras capas) |
| `bars` | 1 | 0 = sin las barras de LED |
| `hex` | 1 | 0 = sin los bokeh nítidos |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo con `requestAnimationFrame` |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Textura de bokeh:** en el original, las zonas claras de los costados están hechas de muchos hexágonos que se prenden y apagan uno por uno. La réplica mide el titileo con gaussianas (más suaves que un hexágono) y le pone encima un patrón fijo de hexágonos, así que el brillo y el ritmo coinciden, pero el grano es menos nítido y no titila hexágono por hexágono. Solo 10 bokeh tienen forma y encendido propios.
- **Barras:** se ven como franjas lisas. En el original se nota, muy leve, una cadena de hexágonos dentro de la barra.
- **Datos medidos:** el titileo no es una regla, sino una tabla de amplitudes medida en el video (como las tablas de ritmo de `auto-finance`). Si cambia el original, hay que correr `medir.mjs` de nuevo.
- **Bordes:** el bokeh blanco del borde izquierdo (40, 190) queda algo más apagado que en el original.
