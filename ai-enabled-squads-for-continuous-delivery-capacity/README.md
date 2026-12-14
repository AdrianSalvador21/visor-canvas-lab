# Plano de puntos con bokeh, loop de 8 s

Réplica del banner *Ai-Enabled Squads For Continuous Delivery Capacity* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`).

**Un plano de puntos de luz en rejilla visto con profundidad de campo:**
- solo una franja horizontal (y ≈ 228) queda nítida: una matriz de puntos de ~3 px separados ~9 px, como pantalla LED;
- arriba (lejos) y abajo (cerca) los mismos puntos se vuelven **bokeh hexagonal**, cada vez más grande hacia los bordes;
- un campo de ruido pinta **regiones rojas y azules** alternadas cada ~250 px, con huecos oscuros. El rojo es denso y parejo (de lejos queda como bruma), el azul tiene pocos puntos muy brillantes (de lejos quedan hexágonos sueltos);
- cada punto **titila** con su propia fase y las manchas **se transforman** poco a poco;
- todo **deriva lento hacia la izquierda**.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Puntos como sprites** (`THREE.Points`, ~33 000 puntos). Cada punto es un sprite cuyo radio es su círculo de confusión: en foco, un disco suave de ~1.6 px; fuera de foco, un hexágono con lados verticales. La intensidad de cada sprite baja con el tamaño (`(r0/r)^1.05` para el rojo, `^1.5` para el azul), así la luz se reparte como en un desenfoque real.
- **Rejilla en perspectiva suave:** filas a profundidad z, `y = YH + F·ZF/z`, con columnas a `F/z` (9 px en la franja enfocada). Hay una segunda capa de puntos, a media celda, más desenfocada: es la bruma que rellena entre los puntos nítidos. Los puntos desenfocados se mueven un poco fuera de la rejilla (el original es un volumen, no una lámina), para que el bokeh no forme un panal regular.
- **Campo de color en el vertex shader** (ruido fbm pegado a cada punto, en px de pantalla): dónde hay luz, huecos, grumos finos y la mezcla rojo/azul. La franja enfocada está casi toda encendida y el rojo domina en ella; arriba domina el azul.
- **Luz aditiva en un búfer de coma flotante** (`HalfFloatType`) y un pase final que la comprime por canal sobre el fondo: `BG + MAXC·(1 − e^(−L))`, más tramado de ±0.5/255 contra bandas.
- **Loop:** el original es un loop con fundido: la escena deriva sin parar y, entre ~2.5 s y ~5 s, se funde con una copia de sí misma desplazada un loop entero (75 px). La réplica hace lo mismo: dos copias de la escena (en `t` y en `t − DUR`, con desplazamiento `−v·t` y `−v·(t − DUR)`) se funden con `smoothstep` entre 2.6 s y 4.8 s. En `t = DUR` solo queda la segunda, que es idéntica a `t = 0`.

## Mediciones del original

- **Fondo:** `rgb(8,12,41)` (el 2 % más oscuro del cuadro); el fondo típico entre puntos es ~`rgb(10,14,45)`. Es un video muy oscuro: luminancia media ~16, p99 ~45–53.
- **Colores:** rojo medio `rgb(44,19,54)` y puntos rojos brillantes `rgb(73,49,109)`; azul medio `rgb(20,37,87)` y puntos azules brillantes `rgb(67,81,130)`.
- **Deriva:** 9.4 px/s hacia la izquierda, igual arriba, en la franja y abajo (medido con correlación entre cuadros cada 0.5 s: −2.35 px a media resolución por cada 0.5 s, constante los 8 s). Sin movimiento vertical.
- **Fundido del loop:** comparando cada cuadro contra el cuadro 0, hay dos mínimos (−16 y +16 px a media resolución) entre 3 s y 4.5 s: el cambio de copia ocurre entre ~2.5 s y ~5 s. El último cuadro y el primero difieren 45 dB (PSNR).
- **Foco:** nitidez por filas (energía del laplaciano) máxima en y = 208–256 y casi nula fuera de y = 160–280; la franja encendida se centra ~15 px más arriba del foco.
- **Brillo por filas:** franja y = 144–240 la más brillante, arriba algo menos, una zona oscura en y ≈ 280–400 y abajo de nuevo bokeh.
- **Bokeh:** hexágonos de ~55–70 px de diámetro en el borde de arriba, ~30 px a 120 px del foco, ~40–55 px abajo.
- **Ritmo:** no hay oleadas ni eventos; los puntos titilan (diferencia entre cuadros a 0.1 s parecida al original) y las manchas cambian bastante en 1 s (`evo` medido contra el original).

Réplica contra original, a 1302×478: en t = 0, RGB medio `16.7/17.0/50.9` vs `16.7/17.0/51.3`, mediana de luminancia 16.0 vs 16.0, p99 54 vs 53; en t = 4, RGB medio `17.7/18.0/52.8` vs `17.3/17.2/51.2`, p99 55 vs 46.

## Cómo usarlo

```bash
cd marketing/ai-enabled-squads-for-continuous-delivery-capacity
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
| `dim` | 1 | Intensidad de la luz (menos de 1 = más apagado) |
| `density` | 1 | Cuánto del plano está encendido |
| `blur` | 1 | Tamaño del bokeh (0 = todo nítido) |
| `twinkle` | 1 | Intensidad del titileo de los puntos |
| `evo` | 0.13 | Rapidez con que se transforman las manchas |
| `speed` | 9.4 | Deriva hacia la izquierda, en px/s |
| `focus` | 228 | Altura de la franja enfocada, en px del cuadro de referencia |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 7 | Semilla del azar (otra distribución de manchas y brillos) |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
