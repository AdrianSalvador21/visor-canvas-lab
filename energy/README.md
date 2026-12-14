# Esfera de energía, loop de 8 s

Réplica del banner *Energy* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3`).

Una **esfera enorme de partículas azules** ocupa el centro: centro ≈ (645, 218) y radio ≈ 372 px, así que se sale del cuadro por arriba y por abajo. Su **limbo izquierdo y el de arriba a la izquierda están encendidos** y se deshacen en motas y fibras finas que se agitan todo el tiempo. A media altura, un mechón sobresale hacia la izquierda. Arriba a la izquierda, donde la esfera toca el borde del cuadro, hay un **punto caliente** azul claro, y abajo a la derecha el limbo tiene un **reflejo azul**. El resto de la cara es una bruma tenue y moteada, cruzada por una red de fibras muy suaves.

A la izquierda, un **plano de puntos blancos en filas** (en perspectiva: arriba las filas están más juntas) **ondula arriba y abajo**. A la derecha de la esfera parpadean a ratos unas **llamadas HUD** diminutas: cuatro cuadritos y una línea guía.

El original es un **loop de ida y vuelta** (boomerang): el cuadro k es casi igual al 239 − k. La réplica avanza 4 s y retrocede 4 s.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Fondo y bruma de la esfera en un shader de pantalla completa** (Three.js):
  - **Fondo:** polinomio cúbico en (x, y), ajustado por mínimos cuadrados a la media temporal del original fuera de la esfera (error medio 0.8/255).
  - **Bruma:** cara con brillo base más un anillo del limbo. El anillo usa un perfil medido cada 30° (amplitud y radio del pico). Sube hacia el pico, se mantiene en una meseta (≈ 0.6) y cae de golpe en el borde (r ≈ 1).
  - **Borde:** se deforma con ruido (lóbulos que cambian despacio) solo del lado izquierdo; el derecho queda liso y suave.
  - **Textura:** pliegues de ≈ 30–90 px, un moteado fino de motas de 2–3 px que cambia rápido, pelusa que asoma del borde, un mechón fijo a media altura, el punto caliente, el reflejo azul de abajo a la derecha, una red tenue de fibras y vetas casi horizontales arriba.
- **Partículas** (mezcla aditiva, puntos gaussianos):
  - ≈ 90 000 de **grano**, repartidas según la densidad medida. Tiemblan unos px y titilan rápido, en manchas de ≈ 10 px.
  - ≈ 7 000 **fibras**: cadenas de 16 puntos que nacen en el limbo y se curvan siguiendo un campo de ruido, que se rehace cada ≈ 0.2–0.3 s.
- **Plano de puntos:**
  - 13 filas con separación 21 + 0.17·y px y un punto cada 8–11 px (85 % presentes).
  - Cada fila se desplaza en vertical con una suma de 3 senos (≈ 2.9 s, ≈ 2 s y ≈ 5 s). La amplitud crece hacia abajo: 8 + 0.14·y px.
  - Los puntos se apagan al entrar en la esfera y en las filas de más abajo.
- **Llamadas HUD:** 6 eventos con la posición y el momento medidos en el original. Parpadean cuadro sí, cuadro no, como en el original.
- **Tiempo:** todo depende de τ(t) = 4 − |4 − t| (ida y vuelta). Vale 0 en t = 0 y en t = 8, así que el loop cierra sin costura. El azar lleva semilla (`mulberry32`) y el ruido es determinista.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8.0 s, 240 cuadros a 30 fps (sin cuadros repetidos), 1302×478 |
| Loop | Ida y vuelta: el cuadro k ≈ el cuadro 239 − k, tanto en la esfera como en los puntos. Sin fundido. El salto 239 → 0 es como uno entre cuadros consecutivos. |
| Fondo (esquinas) | arriba-izq. (7, 47, 81) · abajo-izq. (7, 40, 101) · arriba-der. (7, 35, 73) · abajo-der. (6, 25, 83) |
| Cara de la esfera | centro ≈ (9, 55, 110), unos +4/+8 (G/B) sobre el fondo |
| Limbo izquierdo | pico ≈ (14, 75, 150) a r ≈ 0.81 (+21/+44 sobre el fondo); borde nítido en r ≈ 1.0 |
| Arriba-izquierda | pico ≈ (14, 77, 153) a r ≈ 0.93; punto caliente hasta (32, 87, 182) en (357–390, 5–20) |
| Abajo-derecha | reflejo solo azul: +15 en B a r ≈ 1.0 |
| Puntos | aporte medio ≈ (+8, +8, +11): blanco azulado. Filas en y ≈ 36, 61, 88, 116, 137, 187, 246, 314; un punto cada ≈ 10 px. Se mueven 25–65 px en vertical (más abajo, más). Su x no cambia. |
| Llamadas HUD | (τ, posición): 0.0–0.26 s (1093, 99) · 0.92–1.16 (1075, 293) · 1.74–1.88 (1063, 24) · 2.32–2.56 (1099, 116) · 2.96–3.22 (1104, 126) · 3.64–3.82 (1120, 277) |
| Brillo (cuadro t = 0) | media RGB (7.9, 48.9, 103.0), L p5 29.2 · p50 44.3 · p99 70.0. Réplica: (8.2, 48.8, 103.8), p5 29.3 · p50 44.3 · p99 71.4 |

## Cómo usarlo

```bash
cd marketing/energy
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --loopcheck
```

`node_modules/` se copió de `../hex-grid` (three + puppeteer-core). Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de la esfera y los puntos |
| `haze` | 1 | Bruma suave de la esfera (0 = solo partículas) |
| `grain` | 1 | Cantidad de partículas de grano |
| `fibers` | 1 | Cantidad de fibras |
| `turb` | 1 | Cuánto se agitan las fibras, el grano y el borde |
| `waves` | 1 | Amplitud de las ondas del plano de puntos |
| `dots` | 1 | Brillo de los puntos |
| `hud` | 1 | 1 = llamadas HUD; 0 = sin ellas |
| `speckle` / `spkf` | 0.35 / 0.2 | Contraste y tamaño (1/px) del moteado fino de la bruma |
| `fold` | 0.8 | Pliegues del limbo |
| `hair` | 0.6 | Pelusa que asoma del borde |
| `rwout` | 0.04 | Ancho del corte del borde izquierdo (más bajo = más nítido) |
| `web` / `veins` | 1 / 1 | Red de fibras tenues en la cara / vetas horizontales arriba |
| `ggain` / `fgain` | 8 / 12 | Brillo del grano / de las fibras |
| `seed` | 7 | Semilla del azar |
| `dur` | 8 | Duración del loop en segundos (siempre ida y vuelta) |
| `t` | 0 | Instante inicial |

## Diferencias que siguen abiertas

- **Fibras:** las del original son más largas, peinadas y orgánicas, como pelo o humo. Lo más notorio es el mechón blanco de la izquierda, que se abre en abanico hacia afuera. En la réplica el limbo se ve más como un moteado con grumos ("coliflor") que como fibras sueltas, y el mechón es una punta más simple.
- **Forma del borde:** el original tiene entrantes y labios propios de cada momento, por ejemplo una muesca sobre el mechón en t = 0. En la réplica salen de ruido: el contorno general coincide, el detalle no.
- **Contraste a escala de píxel:** el original está muy comprimido (bloques de H.264) y su textura es más blanda. La réplica da motas más nítidas: en el limbo, la desviación del pasa-altos es ≈ 6 contra ≈ 2–4, y algunos píxeles sueltos son más brillantes (máx. L ≈ 100 contra ≈ 85). La media, la mediana y el p99 sí coinciden.
- **Ritmo del parpadeo:** entre cuadros consecutivos la réplica cambia menos que el original en la cara (0.2 contra 0.9 de diferencia media). Parte de esa diferencia es ruido de compresión del original, que no se imitó.
- **Plano de puntos:** las ondas son una suma de senos con amplitud y período parecidos a los medidos. No reproducen la forma exacta de cada ola (en el original, picos más agudos en las filas de abajo), y en miniatura los puntos se ven algo más tenues que en el original.
- **Limbo derecho:** en el original hay estelas tenues y un arco de fibras arriba a la derecha. En la réplica es más liso.
