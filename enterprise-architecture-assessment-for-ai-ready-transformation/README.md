# Ciudad holográfica, loop de 8 s

Réplica del banner *Enterprise Architecture Assessment For Ai-Ready Transformation* (video original de 8 s, 1302×478, 30 fps reales; los cuadros de referencia están en `ref/`).

Es una **ciudad holográfica de arquitectura vista desde arriba en diagonal**:
- manzanas en rejilla con torres y bloques oscuros translúcidos, con caras hechas de **líneas de barrido horizontales** (lisas o punteadas);
- aristas verticales punteadas, techos y placas del suelo rayados como peines;
- **trazas largas de circuito** y haces de líneas paralelas sobre las calles;
- polvo de luz cian.

La cámara se desliza despacio hacia el fondo de la calle: el contenido **baja hacia la izquierda a ~20 px/s**. Mientras tanto, la ciudad **se va rehaciendo**: cada pieza aparece y se desvanece (0.5–1.1 s) con su propia vida. Un **desenfoque tilt-shift** deja nítida la franja central y borrosos arriba y abajo.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Geometría en Three.js, en 4 mallas fusionadas.** Todo depende del tiempo y de una semilla (`mulberry32`).
  - **Caras de cajas:** la misma geometría se dibuja tres veces:
    - una pasada que solo escribe profundidad, tramada mientras la pieza aparece o se va;
    - una pasada oscura que atenúa lo de atrás (destino × (1 − α));
    - una pasada aditiva con el patrón procedural de líneas, con antialias por `fwidth` (bajo 1 px conserva la energía).
  - **Líneas:** cintas que miran a la cámara, de 1 px como mínimo y con puntos opcionales. Las del suelo van antes de las caras oscuras y se ven atenuadas a través de ellas. Las elevadas van después, con profundidad.
  - **Polvo de luz:** cuadros redondeados.
- **Loop sin costura con eventos.** Cada pieza tiene nacimiento `u` y vida `L`. Su tiempo local es `τ = (t − u) mod 8`, y su posición avanza `+z · SPEED·(u + τ)` con el mundo. El mundo avanza **KP = 1 manzana por loop** (entero), así que al dar la vuelta las piezas siguen alineadas con la rejilla.
- **Una pieza por manzana.** Cada carril de manzanas (columna en x) tiene una sola línea de tiempo sin solapes. Un evento en el instante `U` se dibuja en la manzana `−floor(U/8)` con `u = U mod 8`, que es equivalente por la periodicidad del loop. Así, una manzana nunca aloja dos piezas a la vez.
- **Piezas protagonistas,** para seguir el ritmo del original:
  - una torre alta a la izquierda del centro, visible de t ≈ 6.2 a t ≈ 2.5 (cruza el loop). En el original, la torre con el glifo "N" se desvanece hacia t = 2.3 y vuelve hacia t = 6.5.
  - un grupo brillante a la derecha, que sube entre t ≈ 4 y 7. En el original, esa zona se aclara entre t = 4.3 y 6.7, según la tabla de brillo por parches.
- **Posproceso:**
  - 3 niveles de desenfoque (1/2, 1/4 y 1/8 de resolución), mezclados según la altura en pantalla;
  - resplandor;
  - fondo `rgb(6,8,33)` y saturación suave por canal hacia el pico medido.

## Mediciones del original

| Qué | Valor |
|---|---|
| Duración / tamaño | 8.0 s, 240 cuadros, 1302×478. No repite cuadros (30 fps efectivos). No es de ida y vuelta (PSNR t vs 8−t ≈ 31 dB, como dos cuadros cualesquiera). No cierra con fundido. Cuadro 0 vs 239: 42 dB, igual que dos cuadros consecutivos: ya era un loop. |
| Fondo / brillo | p5 ≈ (6,8,37), p50 ≈ (9,11,50), media ≈ (9.3–10.8, 11–11.7, 49–54), p99 ≈ (21–36, 24–31, 79–108), máximo (70,67,136) |
| Tonos de lo brillante (B > 65) | violeta (20,12,74), cian (10,24,78), azul (14,14,73) |
| Líneas dominantes | Eje x a +29° en todo el ancho. Eje z (la calle) a −32° a la izquierda, −42° al centro y −44° a la derecha (perspectiva). Réplica: +33/+29/+26° y −37/−42/−49°. |
| Movimiento | Flujo por bloques entre cuadros a 0.2 s: arriba ≈ (−20…−10, +10) px/s, al centro (−23…−14, +15), abajo (−25…−15, +16). Constante durante todo el loop. Réplica: (−18…−10, +10…13), (−18…−10, +13…14), (−20…−10, +14…15). |
| Nitidez (laplaciano por bandas) | Nítido entre y ≈ 0.30 y 0.69 del alto. Arriba y abajo, igual de borroso (tilt-shift simétrico centrado en 0.5). |

Brillo de la réplica en los mismos instantes: media ≈ (9.8–12.5, 12.3–14.2, 49.5–58), p5 ≈ (7,9,40), p99 ≈ (21–33, 24–30, 79–105).

## Cómo usarlo

```bash
cd marketing/enterprise-architecture-assessment-for-ai-ready-transformation
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png; versión aclarada con ?x3 contra ref/ref-sheet-x3.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seq
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1302x478 --tag -seqx3 --query x3
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×704, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. `node_modules/` se copió de `../hex-grid`.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1.2 | Intensidad del contenido |
| `bloom` | 0.8 | Resplandor suave alrededor de lo brillante |
| `haze` | 1 | Bruma de fondo (más clara arriba) |
| `blur` | 1 | Fuerza del tilt-shift (0 = todo nítido) |
| `focus` | 0.5 | Centro de la franja nítida (0 = arriba, 1 = abajo) |
| `band` | 0.19 | Media altura de la franja nítida |
| `density` | 1 | Cantidad de piezas (más alto = huecos más cortos entre piezas de una manzana) |
| `life` | 1 | Escala de la vida de las piezas |
| `kp` | 1 | Manzanas que avanza el mundo por loop (entero; 2 = el doble de rápido) |
| `yaw`, `pitch`, `fov`, `dist` | 38, 45, 17, 9.5 | Cámara (giro, inclinación, campo de visión vertical y distancia) |
| `seed` | 11 | Semilla del azar (otra ciudad) |
| `dur` | 8 | Duración del loop en segundos |
| `x3` | — | Vista aclarada, igual que `ref/*-x3.png` |
| `play` / `t` | — / 0 | Animar en vivo / instante inicial |

## Diferencias que siguen abiertas

- **No es la misma ciudad.** La disposición es procedural. Se igualaron la composición, la escala, los ángulos, la velocidad, los colores, el brillo y el ritmo, pero no cada edificio. El glifo "N" sobre la torre no se reprodujo.
- **El original es más abstracto y entramado.** Tiene más capas translúcidas superpuestas y más líneas finas por zona. La réplica tiene volúmenes algo más definidos y sólidos, y zonas de suelo más limpias.
- **Diferencias de brillo:**
  - en t ≈ 6 la réplica queda un poco más brillante (media azul 58 vs 53);
  - el verde medio queda ~1 nivel arriba;
  - el p999 queda algo por debajo: el original tiene algunos destellos cian más intensos.
- **La franja central es más nítida** que en el original (laplaciano ~4 vs ~2.8), que además está comprimido. En los extremos, el ruido de tramado sube el laplaciano aunque la imagen esté borrosa.
- **La oclusión entre piezas se tramó** en pantalla mientras cada pieza aparece o se va: es continua, sin saltos, pero se nota un granulado fino en esos momentos si se mira de cerca.
- **Lo que no se mira con el original:** las apariciones y desapariciones de las piezas comunes no siguen las del original una por una. Solo las dos piezas protagonistas siguen su ritmo.

`out/` y `node_modules/` no se versionan.
