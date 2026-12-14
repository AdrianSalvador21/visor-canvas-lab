# Lámina de puntos ondulante, loop de 8 s

Réplica del banner *Privacy Policy* (video original de 8 s, **1306×478**, 30 fps reales, 240 cuadros; los cuadros de referencia están en `ref/`).

Es la clásica **lámina de partículas** que ondula: una rejilla de puntos azules, con puntos lavanda y magenta, vista con teleobjetivo y **profundidad de campo**, sobre azul noche. Ocupa la mitad izquierda e inferior del cuadro y se desvanece hacia la derecha con un borde oblicuo; la derecha queda libre para el texto. De arriba hacia abajo se ven tres tramos de la misma lámina:

- **cortina:** del borde cercano (arriba) a la cresta. Las filas van apretadas y las columnas se leen como trazos verticales, con "ganchos" junto a la cresta;
- **cara:** debajo de la cresta, filas abiertas donde se ven los puntos sueltos (~10 × 8 px);
- **cintas:** la parte lejana, muy desenfocada, que se pliega en cintas azules y magenta a lo largo del borde inferior.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Lo que se midió en el original

Los scripts están en `analisis/` y escriben en `out/` (no se versiona; `out/full.raw` y `out/small.raw` se sacan del video con ffmpeg en `rgb24`).

- **Fondo:** `rgb(7, 8, 38)` (el 54–67 % de los píxeles, exacto).
- **Brillo:** media rgb (8.5–11.5, 9.2–11.7, 45.4–50.4) según el segundo; azul p50 38, p90 67–89, p99 117–131, máximo ≈ rgb(95, 92, 158).
- **Colores de los puntos** (`tonos.cjs`, rgb − fondo con azul = 1): azul (0.07, 0.15, 1), lavanda (0.42, 0.42, 1) y magenta (0.62, 0.12, 1). El magenta abunda en el borde cercano y en algunas cintas de abajo; lo más brillante tiende al lavanda blanquecino.
- **Estructura temporal** (`temporal.cjs`): no repite cuadros (30 fps efectivos), no es de ida y vuelta (t contra 8 − t difiere 7–14 de RMS, contra ~1–1.6 entre cuadros consecutivos), no hay ciclo corto ni cortes ni fundido final. El salto 239 → 0 es 1.65 contra ~1.0 de un paso normal: el original es un loop casi sin costura.
- **Movimiento** (`flujo.cjs`, `slices.cjs`): las columnas de puntos **no se mueven en x**; solo cambian las alturas. Por emparejamiento de bloques, la zona media sube 1–2 px cada 2 cuadros de 7 a ~2 s y baja 1–2 px cada 2 cuadros de ~3 a ~6 s; las cintas de abajo casi no se mueven.
- **Ritmo, segundo a segundo** (hojas cada 0.5 s y cuadros con cuadrícula, `out/gg-*.png`):
  - 0–1 s: borde cercano tenue arriba a la izquierda (y ≈ 118), cresta en arco de (0, 298) a (400, 248);
  - 2–4 s: la lámina está arriba: borde cercano en y ≈ 70–100, cortina llena de columnas hasta la cresta (y ≈ 215 en x = 400);
  - 5 s: la cortina se apaga y la cresta queda sola, alta (y ≈ 200);
  - 6 s: arriba vacío; el borde cercano coincide con la cresta, que sube hacia la derecha de (0, 285) a (550, 190);
  - 7 s: vuelve a asomar el borde cercano tenue arriba a la izquierda.
- **Rejilla** (`pitch.cjs`, autocorrelación): ~12 px entre columnas arriba, ~10 en la cara y ~9 abajo. Lo de arriba es lo más cercano.
- **Borde derecho:** la lámina termina en x ≈ 550–600 arriba y en x ≈ 900–950 abajo, con fundido suave.

## Cómo está hecho

- **Modelo en el espacio de la pantalla, con curvas medidas.** Tres curvas clave dan la forma de la lámina: el borde cercano **E**, la cresta **C** y el comienzo de las cintas **F**. Cada una está medida en el original cada segundo, en x = 0, 200, …, 1000 (tabla `KEYS`, 3 × 8 × 6 valores). Se interpolan con Catmull-Rom en x y con Catmull-Rom **periódica** de 8 muestras en el tiempo.
- **Filas entre las curvas:** 70 filas de cortina entre E y C, que se aprietan contra los dos bordes según una tabla por segundo (`CURTAIN`: cortina pareja a los 2–4 s, filas apiladas en el borde y en la cresta con el medio ralo a los 0, 5 y 7 s); 20 filas de cara entre C y F; 64 filas de cintas desde F hacia abajo, que se pliegan con tres ondas (de 1 o 2 vueltas por loop) y se desenfocan con la distancia. Otras dos tablas por segundo (`GCUR`, `GFACE`) apagan la cortina de 5 a 7 s y la cara a los 4–6 s, como en el original.
- **Columnas** fijas en x, con paso de 12 px en el borde cercano a ~9 px abajo, convergiendo hacia x = 653.
- **Puntos** (`THREE.Points`, ~25 000) con tamaño según el desenfoque de su fila y brillo que conserva la energía (`(tamaño nítido / tamaño)^1.5`), sumados con mezcla aditiva en un buffer flotante. La cresta se aclara hacia el lavanda. Un pase final satura suave por canal hacia el máximo medido, pone el fondo y un tramado de ±0.5/255.
- **Loop:** las curvas usan interpolación periódica y todas las ondas dan un número entero de vueltas en 8 s; además el tiempo de los shaders es `t mod 8`, así que t = 8 es exactamente t = 0.
- **Intento descartado:** primero se probó una superficie 3D de verdad (campo de alturas con ondas, cámara "por debajo" en teleobjetivo, ajuste por descenso por coordenadas contra el video reducido). Reproducía la textura, pero no la forma de la cresta ni el ritmo de la cortina, así que se reemplazó por este modelo de curvas medidas.

## Cómo usarlo

```bash
cd marketing/privacy-policy
cp -r ../hex-grid/node_modules .     # o npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1306x478 --tag -seq
node render.mjs --loopcheck
bash analisis/cmp.sh ""      # hoja réplica/original en out/cmp-seq.png
bash analisis/pares.sh ""    # pares a tamaño completo (t = 0, 2, 4, 6) en out/pares.png
node analisis/perfil.cjs     # perfiles de brillo por bandas, réplica contra original
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×702, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Brillo general de los puntos |
| `gain` | 0.38 | Brillo base por punto (antes de `dim`) |
| `gc` / `gm` / `gf` | 0.8 / 1.5 / 1.1 | Brillo de la cortina, de la cara y de las cintas |
| `ps` / `size` | 4.2 / 1 | Diámetro del punto nítido (px de referencia) y factor |
| `k` / `blur` | 22 / 1 | Desenfoque máximo de las cintas (px) y factor |
| `ex` | 1.5 | Cuánto se apaga un punto al desenfocarse |
| `density` | 1 | Densidad de columnas y filas |
| `mag` | 1 | Proporción de puntos magenta |
| `wob` | 1 | Amplitud de las ondas pequeñas encima de las curvas medidas |
| `seed` | 7 | Semilla de colores y brillos por punto |
| `x3` | — | Vista aclarada |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.

## Verificación

- Varias vueltas de comparación (`out/cmp-seq.png`, `out/cmp-seq-x2.png` aclarada, `out/pares.png`): la composición, el lado de la lámina, el borde derecho oblicuo, el subir y bajar de la cortina y la posición de la cresta siguen al original segundo a segundo.
- Brillo de todo el cuadro (réplica / original): media azul 47–52 / 45–50; azul p99 130–143 / 117–131. Por zonas, abajo (y > 340) 35–47 / 33–43 de azul medio.
- `node render.mjs --loopcheck`: `PSNR t=0 vs t=8.000 … inf`; último cuadro contra el primero 40 dB (dos cuadros consecutivos a mitad del loop: 33.5 dB).
- Un cuadro a 1920×702 tarda bastante menos de 1 s en Chrome headless (8 cuadros con arranque: ~6 s).

## Diferencias abiertas

- **Es un modelo 2.5D:** la lámina sale de curvas medidas, no de una superficie 3D. La forma general coincide, pero los detalles finos de los pliegues (la segunda cresta azul a la derecha, x ≈ 450–800, y los cruces de cintas) no son los del original.
- **La cara y la zona media** quedan más brillantes que en el original (azul medio ~17–22 contra 7–18), sobre todo a los 4–6 s.
- **Las cintas de abajo** muestran más estrías verticales (columnas desenfocadas) y menos líneas brillantes nítidas que el original; el magenta de las cintas es menos intenso.
- **La cresta** es una línea más pareja y más blanca que la del original, que tiene más grano.
- **Picos:** el p99 del azul queda ~10–15 por encima del original.
