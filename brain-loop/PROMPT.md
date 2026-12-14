# Prompt: cerebro de partículas luminoso en una esfera con circuitos

Este documento sirve para replicar en otro chat la animación de `marketing/brain-loop`. Tiene dos partes:

1. **Prompt general:** la idea general.
2. **Especificación con medidas:** los valores exactos de la versión aprobada, para que el resultado sea idéntico y no una reinterpretación.

Imágenes de referencia, todas en `ref/`:

| Archivo | Qué es |
|---|---|
| `ref-a.png` | Cuadro del video original: composición, esfera, circuitos y colores |
| `ref-arrows.png` | El mismo cuadro con flechas: hombro abultado, muescas de la cisura y entrada del hueco |
| `gray726.png`, `gray728.png` | Láminas del *Gray's Anatomy* (dominio público): anatomía lateral real |

---

## Parte 1. Prompt general

> Actúa como creative coder senior, especialista en Three.js y motion design.
>
> Recrea en gráficos web en tiempo real la animación de la imagen de referencia (`ref/ref-a.png`): un **cerebro humano hecho de partículas luminosas lavanda/índigo**, dentro de una **esfera tenue**, sobre un fondo azul noche, con **buses de circuito electrónico** que entran por la izquierda y la derecha hasta el borde de la esfera. Es una reconstrucción fiel de la referencia, no un rediseño.
>
> **Escena**
>
> - **Formato:** cuadro ultra-ancho de ~2.73:1, con la misma proporción que la referencia (1920×704). No es 16:9.
> - **Fondo:** azul noche uniforme. El interior de la esfera es apenas más azul; no debe verse "azul" ni diferente al resto. Hay una bruma suave alrededor del cerebro.
> - **Esfera:** un aro fino, con brillo distinto según el ángulo (como en la referencia, más visible a los lados). Tiene luces 3D que titilan sobre su superficie, concentradas hacia el borde, y cometas con estela que orbitan despacio. Todo gira junto con el cerebro.
> - **Circuitos:** buses paralelos con quiebres a 45°, en espejo a izquierda y derecha, extraídos de la geometría real de la referencia. Algunos terminan en un punto (terminal). Cada ruta se enciende y se apaga con su propio ritmo, y un pulso de luz con estela la recorre, más lento que el parpadeo.
>
> **Cerebro (lo más importante)**
>
> - **Forma:** un solo volumen continuo y orgánico, con proporciones de cerebro real. No se construye con lóbulos separados: eso produce "dos bolas" y bultos. El contorno es redondeado y uniforme, más abultado del lado de la base y algo más angosto hacia la cima.
> - **Hemisferios:** se insinúan con una cisura central angosta, que se abre en "V" al llegar a la superficie superior para marcar la unión.
> - **Hueco:** profundo en la base, atrás, donde iría el cerebelo; no hay cerebelo. De su fondo sale un abanico de hebras finas y continuas (una "sombra" fluida, no puntos) hacia afuera.
> - **Circunvoluciones:** tienen relieve real, con crestas que sobresalen y surcos que se hunden. Se ven como trazos humosos finos que siguen cada pliegue, con los costados de cada giro más brillantes que la cresta, para que se lea el bulto.
> - **Translúcido y ligero:** pocos puntos, una bruma fina que dibuja la forma y ~2% de "neuronas" brillantes dispersas. La cara trasera se atenúa por orientación, sin capas de oclusión que dejen huecos negros. Nunca debe haber puntos o huecos negros.
> - **Separación de lóbulos:**
>   - En la vista de frente, una franja luminosa cruza la cisura desde el pellizco hacia la cima y sale un poco por el borde. Solo se ve cuando el plano central está de canto.
>   - Al girar, la separación la marca una línea de sombra que sigue la superficie, más la cisura de Silvio, tenue, en cada hemisferio.
>   - Nada de esto atraviesa la entrada del hueco.
>
> **Animación**
>
> - **Pose inicial:** el cerebro visto de frente y rotado 90°, con los hemisferios arriba y abajo, la cisura horizontal y la base y el pellizco a la izquierda. Tiene una leve perspectiva de 3/4.
> - **Giro:** lento y continuo, hacia arriba, alrededor del eje horizontal de la pantalla, como en un ícono de órbita vertical.
> - **Vida:**
>   - Las partículas se mueven en pequeñas órbitas sobre la superficie y "respiran".
>   - Las neuronas disparan en grupos vecinos que se propagan, con un destello más blanco y un pequeño empuje hacia afuera.
>   - Ondas de energía recorren el cerebro y una luz suave fluye por las hebras hacia el centro.
> - **Duración:** 7 s. Todo usa funciones periódicas de un reloj determinista, y el giro no tiene que completarse en ese tiempo.
>
> **Implementación**
>
> - **Composición:** una sola página HTML con un `<canvas>` WebGL (Three.js), con fondo, esfera, cerebro, hebras y polvo, y un `<svg>` encima en modo `screen` con los circuitos.
> - **Reloj:** expone `window.seek(t)` para que cada cuadro sea reproducible, y `?play` para verla en vivo en loop. Esa misma página es la que se integra luego en un canvas de una web.
> - **Geometría del cerebro:** función de distancia con signo (SDF) procedural, precalculada a un binario (`data/brain.bin`) para que la página cargue al instante.
> - **Exportación:** Chrome headless (puppeteer-core) captura cuadro por cuadro y ffmpeg arma el MP4. Mismo enfoque que `wedding-test-template/marketing/launch-video`.
> - **Paleta y medidas:** salen de la referencia midiendo píxeles, no a ojo: color de fondo, centro y radio de la esfera, brillo del aro por ángulo, posición y tamaño del cerebro, y trazado de cada ruta de circuito.
>
> **Control de calidad**
>
> - **Comparación:** compara cuadros renderizados contra la referencia, lado a lado y con métricas por región.
> - **Ángulos:** revisa la pose inicial y varios puntos del giro (0, 1.5, 3.5 y 6.9 s).
> - **Loop:** verifica que todo sea determinista y periódico.
> - **Al ver en vivo, comprueba que:**
>   - no haya puntos negros;
>   - la franja central no atraviese el hueco;
>   - la silueta se lea como cerebro y no como óvalo genérico ni como "dos bolas".

---

## Parte 2. Especificación exacta (versión aprobada)

Todas las coordenadas 2D están en píxeles del cuadro de referencia de **1917×701**. El cuadro se escala por altura y se centra. El cerebro usa coordenadas de modelo con largo ≈ 1: `x` va del frente (−) hacia atrás (+), `y` es arriba y `z` separa los hemisferios (±).

### Archivos

| Archivo | Rol |
|---|---|
| `composition.html` | Escena completa (Three.js + SVG); `window.seek(t)`, `?play` |
| `brain.js` | SDF del cerebro, campo de circunvoluciones, muestreo de partículas |
| `gen-brain.mjs` | Precalcula `data/brain.bin`. Cabecera: `uint32 n`, `f32 escala = 0.6`, `f32 cx,cy,cz`. Luego registros de 12 bytes: `int16 xyz`, `int8 normal`, `u8 tipo`, `u8 brillo`, `u8 semilla` |
| `data/circuits.json` | 53 rutas de circuito extraídas de la referencia; `pad: true` en 8 terminales |
| `data/rim.json` | Brillo del aro de la esfera: 120 muestras, una cada 3° |
| `render.mjs` / `finalize.mjs` / `serve.mjs` | Render determinista, entregables y servidor local (puerto 4173) |

Las herramientas de medición que generaron los datos están en `ref/`: `vectorize.mjs`, `link.mjs`, `pads.mjs`, `sphere.mjs`, `rim.mjs`, `compare.mjs`.

### Fondo, esfera y cámara

| Elemento | Valor |
|---|---|
| Salida | 1920×704 px, 30 fps |
| Fondo | `rgb(9, 12, 35)` |
| Interior de la esfera | +13 de azul, con transición suave en el borde (medido: b 35 → ~48) |
| Esfera | centro (960, 349), radio 413 px |
| Aro | gaussiana de σ 1.5 px, intensidad por ángulo según `rim.json`, ganancia 1.15, color (0.5, 0.5, 1) |
| Bruma del cerebro | centro (952, 352), semiejes 270×215, ganancia 30, caída `exp(−5·(e−1))` fuera de la elipse |
| Cámara | perspectiva, FOV 22°, distancia 6; mundo por px de referencia = `2·6·tan(11°)/701` |
| Partículas | se dibujan en un render target HalfFloat y se combinan con desenfoque gaussiano 7×7 (σ 0.8 px), mezcla nítida 0.5 y rodilla `x/(1+x/0.6)` |

### Circuitos (SVG)

| Elemento | Valor |
|---|---|
| Geometría | `data/circuits.json` |
| Color | `rgb(78, 92, 236)` |
| Trazo base | 1.25 px con desenfoque de 0.75; glow de 3 px con blur 3.4 |
| Brillo global | `LK = 0.45` |
| Nivel en t=0 | brillo medido en la referencia × 1/62 |
| Parpadeo | armónicos enteros 2, 3 y 5 por ciclo de 14 s; nivel mínimo 0.12; opacidad = `LK·(0.22 + 0.78·nivel)` |
| Pulso | cabeza + estela de 3 trazos (10 px, 38 px y 120 px, con opacidad 1, 0.5 y 0.22) + glow ancho de 6 px con blur 6 |
| Velocidad del pulso | 12 pasadas (rutas < 260 px) o 6 pasadas (el resto) por cada 101.8 s; 80% de las rutas lo llevan |
| Terminales | círculo de r 2.4 + glow de r 4.5; destellan cuando el pulso llega |

### Luces de la esfera

| Elemento | Valor |
|---|---|
| Radio 3D | `r·WPP / √(1 + (r·WPP/6)²)`, para que la silueta coincida con los 413 px |
| Luces de superficie | 2600, ganancia 1.6, titileo con frecuencia entera, más visibles hacia el borde: `0.25 + 1.2·(1−|n·v|)³`, ×0.55 en la cara trasera |
| Cometas | 6 en círculos máximos aleatorios, de 160 puntos con estela, ganancia 2.4, 1–2 vueltas por cada 101.8 s |
| Rotación | igual a la del cerebro |

### Polvo

650 motas: 85% dentro de la esfera. Deriva de 6 px con armónicos enteros, ganancia 0.5 y tamaño de 2.2–4.2 px.

### Forma del cerebro (`brain.js`)

| Componente | Valor |
|---|---|
| Perfil | `yb = y − 0.06·x² + 0.03·x` |
| Volumen único | elipsoide en (0.01, 0.05, 0) con radios rx 0.52, ry 0.33 (cima) / 0.30 (base) y rz variable |
| Ancho variable | `rz = 0.405 + 0.075·clamp((0.05 − yb)/0.3, −1, 1)`: 0.48 en la base, 0.33 en la cima |
| Ondulación orgánica | `+0.012·ruido(2.2·p)` |
| Circunvoluciones (relieve) | `f` = ruido Perlin deformado (frecuencia 6.4, deformación 0.3, semillas 11 y 29); `gf = √(f² + 0.0009)`; `b = smoothstep(gf/0.22)`; `d −= 0.06·(b − 0.5)` |
| Cisura | `fis = z − 0.006 − 0.28·max(0, y − 0.2) + 3·max(0, 0.03 − y)`; `d = smax(d, −fis, 0.012)` |
| Hueco | `d = smax(d, −elipsoide((0.24, −0.35, 0), radios (0.32, 0.41, 0.07)), 0.05)` |
| Muestreo | rechazo en banda de ±0.012 sobre la caja [−0.56, 0.56] × [−0.42, 0.42]²; proyección de Newton con paso limitado a 0.01; se descartan los puntos que no convergen |
| Tipos de partícula | líneas de circunvolución: `|f|·8` a menos de 0.1 de un entero (170 k); relleno (45 k); motas (900) |
| Escala en escena | `bscale = 2.0` |

### Pose y giro

| Elemento | Valor |
|---|---|
| Ejes del modelo → pantalla | frente (−x) hacia la cámara; arriba (+y) hacia la derecha; hemisferios (±z) arriba y abajo. Base: `makeBasis((0,0,−1), (1,0,0), (0,−1,0))` |
| Perspectiva | después de la base, Euler(tilt 0, yaw 0.3) |
| Giro | `spin.rotation.x = −2π · t/101.8` (hacia arriba); las luces de la esfera giran igual |
| Duración de la composición | 7 s (`window.DUR = 7`; en `?play` se repite cada 7 s) |
| Ciclo de efectos | 14 s; el giro no se completa en los 7 s |

### Partículas del cerebro (shader)

| Elemento | Valor |
|---|---|
| Cuánto se conserva | relleno 0.074, líneas 0.112, motas 0.16; nube suelta: 1% de copias con despegue de 0.015 a 0.125 → ≈ 24.5 k partículas |
| Ganancias | relleno 0.09, líneas 0.75, motas 0.5, nube 0.16 |
| Neuronas | 1.8% de las partículas; brillo ×2.6 y tamaño ×1.5 |
| Movimiento | órbita en el plano tangente con amplitud 0.024 (relleno), 0.007 (líneas), 0.024 (motas) y 0.05 (nube), y frecuencia 1–2 por ciclo; respiración en la normal = 0.6 × amplitud |
| Disparo de neuronas | `pow(sin(a·k + fase), 9)`, k = 1–2; fase = 0.85·patrón espacial `sin(p·(13, 8.4, 10.6))·cos(p·(−7.6, 12.1, 5.7))` + 0.15·aleatorio; empuje de 0.012; ganancia 3.2 |
| Ondas | 3 ondas, ganancia 0.9, base 0.4, fases enteras |
| Orientación | cara trasera ×0.06; brillo de borde 0.9·(1−|n·v|)^2.5 |
| Pendiente (líneas y relleno) | `0.45 + 1.9·(1−|n·v|)^1.3` |
| Paredes del hueco | atenuadas ×0.12, sin brillo de borde, en la zona |z| < 0.06–0.11, |n.z| > 0.6–0.85 y por debajo del pellizco |
| Oclusión | desactivada (`?occ=1` la reactiva, pero deja huecos negros) |

### Líneas (LineSegments aditivos, sin prueba de profundidad)

| Elemento | Valor |
|---|---|
| Trazos de circunvoluciones | 14% de las partículas de línea; segmento tangente al pliegue (perpendicular al gradiente de `f` en el plano tangente), de 0.024–0.048 de largo; ganancia 0.07; pendiente `0.45 + 1.9·(1−|n·v|)^1.3`; cara trasera ×0.04 |
| Hebras del hueco | 26 haces de 10 curvas Bézier cuadráticas, de 48 segmentos; parten del punto focal (0.24, 0.04, 0) ± un pellizco de 0.12×0.03; llegan a la superficie inferior (y < −0.12, distancia de 0.22 a 0.7); curvatura en un mismo sentido, de 0.12–0.24 × la distancia; abiertas 0.11 en la punta; ganancia 0.07; flujo hacia el centro |
| Franja central | 24 líneas en el plano z ≈ 0, desde el pellizco (y ≥ 0.03) hasta la cima + 0.06; se cortan donde no hay cerebro; brillo 0.11 × `(1 − |n_plano·v|)^4`, así que solo se ve de canto |
| Línea de sombra de la unión | contorno medial (rayos cada 2° en z = 0.035), solo la mitad superior (y ≥ 0.03); 8 hebras; ganancia 0.11 |
| Cisura de Silvio | una por hemisferio, del (−0.3, −0.1) al (0.2, 0.03) proyectada a la cara lateral; ganancia 0.11 × 0.6 |

### Comandos

```bash
npm install
npm run gen-brain     # regenera data/brain.bin después de cambiar brain.js
npm run preview       # http://localhost:4173/composition.html?play
npm run render        # MP4 de 7 s, 1920x704, en out/
node render.mjs --stills 0,1.5,3.5,6.9
```

### Lo que NO hacer (aprendido al iterar)

- Construir el cerebro con lóbulos separados: aparecen "dos bolas", picos y una base recta.
- Usar una capa de oclusión por profundidad: deja huecos y puntos negros, sobre todo en surcos y en la cisura.
- Dibujar la franja central de borde a borde en todo el plano: atraviesa el hueco y al girar parece una lámina flotante.
- Hacer las hebras con puntos: deben ser líneas continuas y finas.
- Llenar el cerebro de puntos: debe ser translúcido.
- Hacer el giro rápido o cambiar el eje: es vertical, hacia arriba y lento.
- Añadir fundidos en el cambio de loop: se probaron y no gustaron. La versión guardada está en `_old/composition-v14-fade.html`.
