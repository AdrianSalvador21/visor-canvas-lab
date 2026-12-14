# Globos de datos, loop de 8 s

Réplica del banner *Banking* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3` porque el original es muy oscuro). Son dos globos terráqueos hechos de puntos verde azulado:
- el **delantero**, a la izquierda y nítido, con los continentes en puntos y el limbo de arriba a la derecha encendido;
- uno **trasero**, más grande y ralo, que asoma detrás hacia el centro, con su limbo derecho como un anillo de puntos.

Entre ambos hay una red de nodos verde muy tenue. Alrededor flotan **números azules de tres cifras** ("345", "567", "354", …), **paneles de datos** (código G `G1 X61.315 Y47.304 E0.29713`, matrices de cifras, columnas desenfocadas que se ven como mosaico), **partículas** y **barritas** azules. Arriba al centro hay un halo azul muy tenue.

La cámara baja despacio: todo sube con paralaje (lo cercano más rápido) mientras los globos giran. Los números y paneles aparecen, cambian de cifras y se desvanecen.

**El original es un loop de ida y vuelta (boomerang):** el cuadro `t` y el `8 − t` son casi idénticos (PSNR ≈ 43 dB, contra 37 dB entre cuadros consecutivos). Avanza 4 s a velocidad constante y frena suavemente al llegar a la mitad. La réplica hace lo mismo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Tiempo de ida y vuelta:** todo depende de `τ(t)`, que va de 0 a 3.7 "segundos de ida" entre t = 0 y t = 4 y vuelve a 0 en t = 8. Es lineal hasta el 85 % de la ida y después frena con una parábola, con velocidad 0 en t = 4. Así, el loop cierra sin costura por construcción.
- **Globos:** son un shader de pantalla completa. Para cada píxel dentro del disco se calcula el punto de la esfera (cara delantera y trasera), se pasa a latitud/longitud con la inclinación y el giro del globo, y se busca el punto más cercano de una rejilla de puntos por filas de latitud. Los continentes salen de un mapa equirectangular de polígonos gruesos, dibujado una vez en canvas 2D.
  - **Sombreado:** el centro de la cara es más oscuro, el limbo de arriba a la derecha brilla y el océano casi no se ve.
  - **Luz:** gira de arriba a la derecha (t = 0) a la derecha (t = 4), y el limbo se enciende más hacia la mitad, como en el original.
  - **Giro:** la tierra se corre a la izquierda unos 22° en la ida (delantero) y 15° (trasero).
  - El globo delantero tapa en parte al trasero.
- **Números y paneles:** son texturas de canvas 2D (`Bahnschrift` negrita, `Consolas`), dibujadas una vez, en planos con mezcla aditiva.
  - El desenfoque de los paneles lejanos es un **sesgo de mipmap**, sin `blur` ni `shadowBlur`, y da el mismo mosaico de bloques que se ve en el original.
  - Cada número fue **seguido en el original** (posición, tamaño, velocidad, cuándo aparece, cuándo cambia de cifras y cuándo se va).
  - Los paneles están en las posiciones medidas en t = 0, 2 y 4 s.
- **Partículas** (puntos, barritas verticales y polvo verde) y **red de nodos:** tienen posiciones con semilla y suben con paralaje según su profundidad.
- **Colores:** se usan tal cual, sin gestión de color. Fondo `rgb(7, 9, 34)` más tramado de ±0.5/255. Los aportes son aditivos y están calibrados con los picos medidos.

## Mediciones del original

| Qué | Valor |
|---|---|
| Fondo | `rgb(7, 9, 34)` (esquinas y abajo) |
| Halo superior | hasta `(8, 15, 52)` en y = 0, x ≈ 500–700; se apaga hacia abajo (y ≈ 200) y hacia la derecha (x ≈ 1100) |
| Puntos del globo (limbo más vivo) | ≈ `(30, 72, 84)`; mediana de los puntos verdes ≈ `(15, 46, 55)` |
| Números | pico ≈ `(17, 62, 152)` |
| Partículas / código G | pico ≈ `(24, 52, 143)` / `(10, 48, 162)` |
| Brillo del cuadro completo | media `(6.6, 11.3, 37.4)`; luma p50 11.5, p99 26–30, máx. 70–75 |
| Globo delantero | centro ≈ (250, 258), radio ≈ 212 px; trasero ≈ (468, 250), radio ≈ 250 (limbo derecho en x ≈ 700–718) |
| Velocidades (ida) | "354" central (−2, −50) px/s · "567" izq. (−8, −39) · "345" (−12, −28) · panel de código G (−15, −30) · números de la derecha (−6, −17) |
| Ritmo | 0–3.4 s: velocidad constante · 3.4–4.6 s: frenada y vuelta · 4–8 s: lo mismo al revés. El código G aparece hacia t ≈ 1.5 s. "345" pasa a "567" (0.6 s), "354" pasa a "324" (3.5 s), etc. |

Réplica a 1920×704, reducida a 1302×478, en t = 0, 2 y 4 s: media `(7.3, 11.3, 38.0)`, p99 27–31 y máx. 74–83. En el disco del globo delantero, p97 ≈ 26 y p99 ≈ 34, igual que el original.

## Cómo usarlo

```bash
cd marketing/banking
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
| `dim` | 1 | Intensidad del contenido (más alto = más vivo) |
| `speed` | 1 | Cuánto se desplaza la cámara (velocidad de subida de todo) |
| `spin` | 1 | Cuánto giran los globos en la ida |
| `particles` | 1 | Cantidad de partículas (1 = 150) |
| `panels` | 1 | Fracción de paneles de datos (0 = sin paneles) |
| `dur` | 8 | Duración del loop en segundos (ida + vuelta) |
| `seed` | 5 | Semilla del azar (partículas, nodos, contenido de los paneles) |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo con `requestAnimationFrame` |

`out/` y `node_modules/` no se versionan.
