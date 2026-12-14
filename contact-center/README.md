# Pistas de luz en L, loop de 8 s

Réplica del banner *Contact Center* (video original de 8 s, **1306×478**, 30 fps, 240 cuadros; los cuadros de referencia están en `ref/`).

**Un piso en perspectiva cubierto de pistas en L anidadas, por las que corren trazos de luz:**
- ~60 pistas paralelas; cada una viene desde la derecha (brazo lateral, que se acerca a la cámara), **dobla en su esquina** y se aleja hacia arriba a la derecha (brazo de profundidad);
- las esquinas van en diagonal desde (277, 395) hasta la esquina superior derecha del cuadro; a la izquierda de la pista exterior no hay nada (queda el fondo para el texto);
- sobre cada pista corren **trazos azules, azul cian y violeta**: entran por la derecha, doblan la esquina y se pierden al fondo;
- cada trazo lleva debajo una **copia blanda** (reflejo en el piso), más notable cerca de la cámara;
- **desenfoque por profundidad:** lo cercano (abajo) está borroso, lo del medio nítido y el fondo apenas suave;
- **loop de ida y vuelta**, como el original: 4 s hacia adelante y los mismos cuadros al revés.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js). Cada píxel se lleva al piso con la **homografía medida** en el original, a coordenadas `(u, v)`: `u` a lo ancho (lateral) y `v` en profundidad. En el piso las pistas son rectas: el brazo lateral es `v = b` (con `u ≥ a`) y el de profundidad, `u = a` (con `v ≥ b`). La distancia en píxeles a cada brazo sale del gradiente de `u` y `v`, así que el grosor, el desenfoque y la velocidad siguen la perspectiva.
- **Pistas:** esquinas en `(a, b) ≈ (c, c)`, con `c` de 0 a 1.75 y separación al azar entre 0.013 y 0.038 (medida: 0.01–0.04, media 0.026), con un pequeño desfase entre `a` y `b` (esquinas escalonadas). Cada pista tiene una línea base muy tenue.
- **Trazos:** 4 por pista, de 0.1–0.6 unidades del piso, que recorren `s` (`s = −(u − a)` en el brazo lateral y `s = v − b` en el de profundidad) a velocidad constante. Cada uno da 1, 2, 3 o 4 vueltas de su recorrido (6 unidades) por 8 s, o sea, 0.75–3 unidades/s. Colores: 50 % azul, 22 % azul cian y 28 % violeta.
- **Reflejo:** la luz se evalúa también 10 px más arriba y se suma ensanchada y tenue (`halo`), con más peso cerca de la cámara.
- **Bruma del piso:** un brillo azul muy bajo dentro del área de pistas, más fuerte al fondo, donde las pistas se juntan. Un pase final comprime la luz sobre el fondo medido: `BG + MAXC·(1 − e^(−L/MAXC))`, con tramado de ±0.5/255 contra bandas.
- **Loop:** `τ = min(t, DUR − t)`. En `t = DUR`, `τ = 0`, idéntico a `t = 0`. Con `?pingpong=0` el tiempo avanza siempre y el loop también cierra, porque cada trazo da un número entero de vueltas.

## Mediciones del original

- **Tipo de loop:** **ida y vuelta.** El cuadro `f` es casi igual al `239 − f` (diferencia media 0.3/255, contra 4–5 entre cuadros cualesquiera). Los cuadros 0–1, 119–120 y 238–239 están repetidos (los giros). `f` contra `f + 120` no se parece (no es un loop de 4 s repetido).
- **Geometría:** con la máxima de los 120 primeros cuadros (`out/max.png`, aparecen todas las pistas) y el tensor de estructura, los puntos de fuga son `(1393, −521)` para los brazos de profundidad y `(−2420, −191)` para los laterales. La homografía `(u, v) → imagen` lleva `(0, 0)` a la esquina exterior `(277, 395)` y `(1, 1)` a `(1120, 225)`. Rectificado, el piso muestra L perfectas con los ejes alineados.
- **Movimiento** (búsqueda de bloques sobre el piso rectificado, cuadro a cuadro): en los brazos laterales la luz va hacia la esquina (`−u`, 0.03–0.09 unidades/cuadro); en los de profundidad, hacia el fondo (`+v`, 0.02–0.13 unidades/cuadro). En pantalla, cerca de la cámara son 35–78 px/cuadro y al fondo 4–6 px/cuadro. No hay movimiento de cámara: las pistas quedan fijas.
- **Fondo:** exacto `rgb(7, 9, 34)`.
- **Colores** (píxeles con B ≥ 110): azul `≈ (20, 20, 130)`, violeta `≈ (50, 20, 145)` y azul cian `≈ (20, 55, 150)`. El máximo es `(70, 72, 168)`.
- **Brillo:** RGB medio entre `9.0/10.7/53.7` y `10.3/11.6/63.0`, con p99 de B entre 142 y 151. Oscila con un ritmo de ~0.7 s (en t = 0, 2, 3, 5, 6 sube y baja).

Réplica contra original, a 1306×478:

| t | RGB medio (réplica · original) | p99 R/G/B (réplica · original) |
|---|---|---|
| 0 | 9.6/12.0/53.9 · 9.6/10.6/54.9 | 39/32/151 · 40/34/144 |
| 2 | 10.3/12.6/55.6 · 10.3/11.6/63.0 | 44/40/157 · 43/42/149 |
| 3 | 9.2/12.0/52.2 · 9.0/10.7/53.7 | 37/36/154 · 35/34/142 |

`node render.mjs --loopcheck`: `PSNR t=0 vs t=8 = inf` (con y sin `pingpong`).

## Diferencias abiertas

- **Los trazos son al azar**, no los del original uno por uno. La densidad y el brillo coinciden, pero no el momento exacto de cada trazo. El original deja a veces vacías las pistas exteriores, y su esquina visible va de x ≈ 280 a x ≈ 450.
- **Las pistas cercanas** (abajo) se ven más gruesas y lechosas que en el original, donde siguen siendo líneas con una copia borrosa aparte.
- **El ritmo de ~0.7 s** del brillo medio del original (oleadas de trazos) no está modelado.
- **El azul medio** es un poco más bajo en los instantes de más brillo (t ≈ 2: 55.6 contra 63) y el verde, ~1.5 más alto.
- **Las L que doblan la esquina** (un trazo que se ve a la vez en los dos brazos) son menos frecuentes que en el original.

## Cómo usarlo

```bash
cd marketing/contact-center
npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1306x478 --tag -seq
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×702, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad del contenido |
| `dash` | 1 | Cantidad de trazos por pista (0.5 = la mitad; 0 = solo las pistas) |
| `speed` | 1 | Velocidad de los trazos (con `pingpong=0` debe ser entera para cerrar el loop) |
| `width` | 1 | Grosor de las líneas |
| `dof` | 1 | Desenfoque por profundidad |
| `glow` | 1 | Reflejo/copia blanda bajo cada trazo (0 = sin reflejo) |
| `halo` | 0.34 | Intensidad del reflejo |
| `roff` | 10 | Desplazamiento del reflejo hacia abajo, en px |
| `haze` | 1 | Bruma del piso |
| `base` | 1 | Brillo de las pistas tenues |
| `pingpong` | 1 | 1 = ida y vuelta como el original; 0 = siempre hacia adelante |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 7 | Semilla del azar (otra distribución de pistas y trazos) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
