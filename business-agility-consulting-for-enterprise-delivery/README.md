# Ciudad-circuito, loop de 8 s

Réplica del banner *Business Agility Consulting For Enterprise Delivery* (video original de 8 s, 1302×478, 30 fps; los cuadros de referencia están en `ref/`).

La cámara **vuela hacia adelante por un pasillo vertical** entre dos "ciudades-circuito" azules, una a cada lado. Todo sale del punto de fuga, en el centro del cuadro:
- bloques cuyos techos (las caras que miran al pasillo) llevan placas de tiras de ventanas, guiones de datos, pistas de circuito y rejillas de puntos, algunas giradas en su plano;
- aristas luminosas y líneas largas a lo largo del pasillo, que en pantalla son radiales;
- muchos guiones cortos y gruesos, trazos oblicuos que cruzan las radiales, líneas transversales y polvo de luz;
- bloquecitos de ventanas que miran a la cámara (los "▮▮▮▮" del original) y alguna mancha redonda cian.

El fondo del pasillo queda oscuro: una **banda vertical en el centro** (x ≈ 600–700 px), donde todo está lejos y se pierde en la niebla. El contenido se agrupa en cúmulos con huecos oscuros entre ellos y es más denso cerca de la horizontal del punto de fuga que arriba y abajo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Geometría en Three.js** (como `../data-tunnel`), en un solo `<canvas>` con cámara en perspectiva (fov vertical 50°). El cuadro se escala por altura y se centra.
  - **Placas:** cuadriláteros texturizados con un atlas de 8×8 patrones dibujado una sola vez en canvas 2D (solo `fillRect`, blanco sobre negro). El shader repite el patrón con `fract()` + `textureGrad`, así no hay costuras de mipmap.
  - **Líneas:** cintas que siempre miran a la cámara, con un ancho mínimo de ~1 px. Las más finas se atenúan en proporción, en vez de parpadear.
  - Todo se suma con mezcla aditiva y MSAA ×4.
- **Ciudad:** filas en y y tramos en z a ambos lados del pasillo (|x| > 0.6, hasta |x| = 7), en 12 capas a distintas distancias laterales. Una máscara de cúmulos (celdas de 1.2 × ~1.3 unidades, valores estratificados por cuadrante para que ningún lado quede más brillante) apaga grupos enteros y deja los huecos oscuros.
- **Movimiento y loop:** el mundo se repite cada `per` = 5.4 unidades en z y se dibuja 2 veces seguidas (profundidad visible ≈ 9.8). La cámara avanza exactamente `per` por loop.
  - Cada pieza mide menos de 1 unidad en z y vuelve al fondo 1 unidad detrás de la cámara.
  - En el fondo aparece con niebla 0, y se apaga al acercarse a la cámara: lo visible queda a media distancia, como en el original.

  Así, el cuadro en t = 8 es idéntico al de t = 0.
- **Posproceso:**
  1. Resplandor azul a 1/4 de resolución.
  2. Suavizado leve: el original es un video comprimido, no tan nítido.
  3. Blanqueo de lo intenso.
  4. Composición `fondo + pico·(1 − e^(−c))` por canal.

## Mediciones del original

| Qué | Original | Réplica |
|---|---|---|
| Fondo (banda central) | `rgb(7,11,64)` | `rgb(7,11,64)` |
| Media RGB (8 cuadros) | ≈ (13.8, 22.2, 83.4) | (14.5, 22.6, 82.4) |
| p50 / p90 / p99 | (11,17,79) / (25,35,100) / (47–60, 64–68, 123–129) | (11,18,78) / (26,40,107) / (55,68,130) |
| 0.1 % más brillante / máximo | ≈ (66,77,137) / (75–78, 86–88, 145–149) | (69,81,143) / (73,86,147) |
| Píxeles con G > 40 / > 60 / > 70 | 7–11.5 % / 1.2–2.6 % / 0.2–0.8 % | 9.3–9.9 % / 1.9–2.5 % / 0.6–0.8 % |
| Punto de fuga (flujo óptico) | (653, 233) px | (651, 233) px |
| Velocidad radial a la altura del punto de fuga, r = 120…600 px | 20, 20, 30, 40, 40, 60, 70, 80, 90 px/s | 20, 30, 40, 50, 40, 60, 80, 100, 140 px/s |
| Velocidad en la franja superior (y ≈ 47) | 20, 40, 40, 50, 60, 70, 80, 100, 90 px/s | 20, 30, 40, 60, 60, 70, 80, 80, 70 px/s |
| Perfil por columnas (G medio, 26 franjas) | 27→29 en los bordes, 12.5 en la banda | 25→27.5 en los bordes, 11.3 en la banda |
| Brillo por sector angular | máximo cerca de la horizontal (25–30), mínimo vertical (12) | igual (23–30 / 11) |
| Energía de líneas a más de 15° de la radial | ~19–22 % | ~16–19 % |

- **Paleta:** los tonos medios son azul (p90 ≈ (25,36,100)) y lo más brillante tiende a blanco azulado, sin saturar del todo. De ahí el blanqueo de lo intenso y el pico por canal (68,76,84) sobre el fondo.
- **Ritmo:** el original no tiene oleadas ni eventos. Es un avance continuo y parejo: la diferencia entre cuadros consecutivos es casi constante, ~1.2–2.1/255, y el brillo medio oscila poco, 21.7–25.3. La réplica también avanza a velocidad constante.
- **Cómo se midió:**
  - las velocidades salen de tiras espacio-tiempo (franjas horizontales apiladas cuadro a cuadro) y de un emparejamiento 1D del desplazamiento radial;
  - el punto de fuga sale del flujo por bloques;
  - las orientaciones salen de un tensor de estructura.

  Los scripts quedaron en `out/` (no se versiona).

## Cómo usarlo

```bash
cd marketing/business-agility-consulting-for-enterprise-delivery
npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
# vista aclarada, para comparar con ref/*-x3.png
node render.mjs --stills 0,2,4,6 --size 1302x478 --tag -x3 --query "x3"
npm run loopcheck      # PSNR t=0 vs t=8: inf
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1.1 | Intensidad del contenido (más alto = menos apagado) |
| `x3` | — | Vista aclarada, para comparar con `ref/*-x3.png` |
| `bloom` | 0.7 | Resplandor azul |
| `soft` | 0.9 | Suavizado final, en px (0 = nítido) |
| `density` | 1.5 | Cantidad de bloques, líneas, guiones y polvo |
| `speed` | 1 | Vueltas del mundo por loop (entero; 2 = el doble de rápido) |
| `per` | 5.4 | Lo que avanza la cámara por loop (en anchos de medio pasillo) |
| `fov` | 50 | Campo de visión vertical, en grados |
| `fog` | 1 | Fuerza de la niebla con la distancia |
| `xg` | 7 | Hasta dónde llega la ciudad hacia los lados |
| `uz`, `uy` | 0.9, 0.16 | Escala de los patrones de las placas (a lo largo del pasillo / transversal) |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 7 | Semilla del azar (otra ciudad; con otras semillas un lado puede quedar más brillante) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Diferencias que siguen abiertas

- **Forma de los elementos:** el original es un render 3D de una ciudad de datos real. Tiene bloques de ventanas más "gruesos" y blancos y placas en paralelogramo bien definidas. La réplica los aproxima con placas texturizadas y guiones. A la vista se nota algo más de "hiperespacio": más guiones cortos y brillantes, y un poco menos de estructura de edificios.
- **Cúmulos:** los huecos oscuros del original son más irregulares y algo más grandes. En la réplica, la máscara es periódica en z (se repite cada 5.4 unidades), así que el patrón de cúmulos por fila se mantiene durante el loop.
- **Velocidad en los bordes:** a la altura del punto de fuga, lo más cercano (r ≈ 550–650 px) va ~1.3–1.5 veces más rápido que en el original. El resto coincide dentro del error de la medición.
- **Repetición en profundidad:** el mundo se dibuja 2 veces seguidas en z. Un elemento lejano puede tener un "gemelo" más chico detrás, en la misma dirección desde el punto de fuga. Con la niebla y la densidad no se distingue a simple vista.
- **Contraste fino:** la réplica es algo más nítida que el original (desviación local 5.7 contra ~4). El parámetro `soft` lo ajusta, a costa de perder detalle.
- La réplica no reproduce la deriva leve de la banda central que tiene el original (±20 px entre t = 5 y t = 6.5 en la parte superior).
