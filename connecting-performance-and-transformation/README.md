# Franjas diagonales con luces, loop de 5.6 s

Réplica del banner *Connecting Performance And Transformation* (video original de **5.6 s**, 1292×478, 30 fps, 168 cuadros; los cuadros de referencia están en `ref/`, con versiones aclaradas `-x3`).

El fondo es azul marino y está hecho de **franjas diagonales a 45°** que suben hacia la derecha, como capas de papel apiladas, con bordes nítidos y sombras suaves. Encima hay **cuatro manojos de líneas finas paralelas** (3, 4, 4 y 4 líneas) y **líneas sueltas brillantes** que marcan los bordes de las franjas.

Hay dos movimientos:
- **Ondulación:** todas las líneas y bordes se mecen de lado, perpendiculares a su dirección. Cada una hace un ciclo por loop, desfasada unos 36° de la vecina, como una ola que cruza el manojo. Cuando una línea llega al borde de su franja, pasa por debajo de la franja vecina y desaparece.
- **Luces:** son halos alargados, cian-azules, que encienden las líneas casi en blanco y recorren los manojos a lo largo de la diagonal a ≈ 300 px/s. En la mitad izquierda bajan hacia abajo-izquierda y en la derecha suben hacia arriba-derecha. Cada luz entra por un borde del cuadro, avanza y se apaga.

**No es un loop de ida y vuelta.** El cuadro `t` y el `5.6 − t` son distintos (PSNR 26–29 dB, contra 41–44 dB entre cuadros consecutivos). Avanza siempre hacia adelante, y el cuadro 5.6 coincide con el 0.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

Todo se dibuja por píxel en un **shader de pantalla completa**. Se usan dos coordenadas diagonales, en px del cuadro de referencia: `u = x + y`, a lo ancho de las franjas (0–1768), y `v = y − x`, a lo largo. El cuadro se escala por altura y se centra.

- **Fondo de franjas:** es un perfil 1D medido (LUT de 1769 colores) en *coordenadas de franja*.
  - Siete bordes móviles son las anclas: el `u` del cuadro se convierte en coordenada de franja con una interpolación lineal por tramos entre los bordes, y así las franjas se ensanchan y angostan con la ondulación.
  - Encima va un sombreado 2D de baja resolución (81×30) medido en el original: más oscuro abajo a la izquierda y con variaciones a lo largo de cada franja.
  - La LUT se afinó **en lazo cerrado**. Se renderizan los 168 cuadros, se mide el perfil de la réplica igual que el del original y se corrige la diferencia. Bastaron tres vueltas, con un error medio menor a 0.1 nivel.
- **Líneas sin luz:** son biseles. Llevan un brillo suave casi blanco y, del lado `+u`, una sombra que se recupera en unos 15 u, como el borde de una capa de papel. Cada una tiene su recorte contra el borde de su franja (manojo A contra E_A, B contra E_B, D contra el borde de D).
- **Ondulación:** cada línea y cada borde siguen `u(t) = c + a·cos(ωt) + b·sin(ωt)`, con `ω = 2π/DUR`. El ajuste de Fourier contra las posiciones medidas en los 168 cuadros deja un error de 0.4–0.9 px; el segundo y el tercer armónico son despreciables. Las líneas que pasan por debajo de una franja, y por eso no se pueden seguir todo el tiempo, se completaron con el patrón de fase del manojo.
- **Luces:** hay 18 en seis corrientes: los manojos A, B, C y D y las líneas sueltas L648 y L973.
  - **Trayectoria:** cada luz avanza en línea recta y a velocidad constante en `v`. Los valores salen de ajustar la cresta de cada luz en quimógrafos `v × t`.
  - **Brillo:** tiene fotogramas clave cada 3 cuadros, interpolados con Catmull-Rom.
  - **Halo:** es una meseta a lo largo de la diagonal (FWHM ≈ 195 en `v`) y, a lo ancho, un núcleo del ancho del manojo con caída gaussiana y cola exponencial. Color medido: aporte `(0, 0.46, 1)`.
  - **Líneas encendidas:** se mezclan hacia `rgb(65, 88, 155)`, porque en el original ese color satura y no crece con el halo. El tramo encendido es un poco más largo que el halo (FWHM ≈ 220).
  - **Calibración:** los brillos de cada luz también se afinaron en lazo cerrado, comparando quimógrafos contra una base fija. El error medio final es menor a 1 nivel.
- **Colores:** se usan tal cual, sin gestión de color, más un tramado de ±0.5/255.
- **Loop:** las ondulaciones tienen período DUR y cada luz vive en tiempo local `mod 168` cuadros, así que el loop cierra sin costura.

Los datos medidos (LUT, sombreado y luces) están embebidos en `composition.html`, entre `// @@DATOS@@` y `// @@FIN DATOS@@`.

## Mediciones del original

| Qué | Valor |
|---|---|
| Fondo base | `rgb(7, 13, 55)` (arriba a la izquierda) |
| Franja clara (entre E_B y la línea L648) | ≈ `(8, 22, 70)` |
| Franja oscura de la esquina inferior derecha | ≈ `(7, 9, 40)` |
| Sombras bajo los bordes C y L973 | ≈ `(7, 13, 45–50)` |
| Líneas sin luz | brillo +4…+6, sombra −3…−7 en azul |
| Líneas encendidas | ≈ `(65, 88, 155)`; máximo del cuadro `(76, 99, 173)` |
| Halo de las luces | aporte ≈ `(0, +22…30, +36…55)` |
| Ángulo | 45° exactos (`u = x + y` constante a lo largo de cada línea) |
| Ondulación | 1 ciclo por loop. Manojos: ±16 u (A ±20, D ±28), desfase ≈ 36° entre líneas vecinas. Bordes: ±5…±16 u |
| Velocidad de las luces | 12–14 u/cuadro en `v` ≈ 280–300 px/s a lo largo de la línea. B y L648 bajan hacia abajo-izquierda; C, D y L973 suben hacia arriba-derecha; A asoma casi quieta por el borde superior |
| Ritmo (cuadro en que entra cada luz) | B: 0, 36, 124 · L648: 28, 112, 153 · L973: 15, 61, 102 · C: 29, 69, 110 · D: 50, 90, 131 · A: picos en 14, 55, 142. Cada luz dura ≈ 1.3–2.5 s |
| Brillo del cuadro | media `(8.1, 17.5, 63.2)`; azul p5 49, p50 60, p99 118–125 |

Réplica a 1292×478 en los mismos instantes: media `(8.0, 17.4, 62.3)`; azul p5 48–50, p50 60, p99 110–122. Contra el cuadro del original en el mismo instante da un PSNR de 33.5–36 dB.

## Cómo usarlo

```bash
cd marketing/connecting-performance-and-transformation
npm install            # o copiar node_modules de ../hex-grid
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png: un cuadro por segundo, t = 0…5)
node render.mjs --stills 0,1,2,3,4,5 --size 1292x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×710, 30 fps, 168 cuadros) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de las luces y del encendido de las líneas |
| `glow` | 1 | Brillo de los halos |
| `lines` | 1 | Relieve (brillo y sombra) de las líneas sin luz |
| `wave` | 1 | Amplitud de la ondulación (0 = líneas quietas) |
| `shade` | 1 | Sombreado 2D medido (0 = solo el perfil de franjas) |
| `x3` | — | Vista aclarada, como `ref/*-x3.png` |
| `dur` | 5.6 | Duración del loop en segundos (estira todo el tiempo por igual) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
