# App Stratis en el celular, loop de 8 s

Réplica del banner *Estratis An Ai Platform For Talent, Performance, And Compliance* (video original de 8 s, **1118×460**, distinto tamaño que los demás; los cuadros de referencia están en `ref/`).

A diferencia de los otros banners, no es un fondo abstracto: es **un celular con la app Stratis**, todo **desenfocado y oscurecido** sobre azul casi negro, con **manchas lavanda** (metabolas) y **círculos rojos**. Son **tres tomas con corte seco** (no es un boomerang ni cierra con fundido; el cuadro final y el inicial son tomas distintas, igual que en el original):

| Toma | Tiempo | Qué se ve |
|---|---|---|
| A | 0–1.70 s | Celular de frente, quieto, con la pantalla de inicio de sesión ("Stratis", ilustración, "Username", "Password"). A cada lado, manchas lavanda que se deforman: a la izquierda un círculo grande del que se separa un lóbulo hacia abajo; a la derecha tres lóbulos que se reacomodan. |
| B | 1.70–5.23 s | Toma inclinada de la pantalla "Hello Oscar / Welcome to eStratis" con las tarjetas "My Talent" (naranja) y "New Talent" (azul). El celular gira de 17.5° a 7.4° y sube; un círculo chico baja (~39 px/s); a la derecha otro baja más rápido (~85 px/s) y se estira; abajo a la izquierda entra una mancha tapada por la espalda (oscura) de un segundo celular. |
| C | 5.23–8 s | Espalda de un celular (dos lentes y flash) a la izquierda y la pantalla con tarjetas ("My Talent", "New Talent", "Notification Center", "Customer Support") a la derecha. A los 6.27 s la pantalla pasa a "Do you require a **new service** for your area or project?" con la transición *push* de iOS. Un reflejo recorre la espalda: las lentes pasan de claras a oscuras y aparece el texto "Time". Dos círculos rojos suben acelerando. Todo deriva suavemente (salida suave). |

El original **repite cuadros**: en A y B uno de cada 6 (25 cuadros distintos por segundo); en C unos 2 de cada 7. La réplica repite exactamente los mismos cuadros (`?step=0` lo desactiva).

## Cómo está hecho

- **Un shader de pantalla completa** (Three.js) pinta la escena nítida, en px del cuadro de referencia, en un *render target* del tamaño de la referencia:
  - fondo medido `rgb(8,10,37)`;
  - **metabolas**: unión suave (`smin`, k = 60 px) de círculos. En la toma A los círculos se **ajustaron por búsqueda al azar a la máscara de las manchas del original** cada 6 cuadros (error < 3 % del área) y se interpolan; en B el círculo chico y el de la derecha siguen trayectorias medidas cuadro a cuadro, y la mancha de abajo y la espalda que la tapa se ajustaron igual que en A. Color plano `rgb(39,47,122)`, borde inferior más cian `rgb(42,60,124)` y pliegues algo más violetas donde se funden los círculos;
  - **celulares**: rectángulos redondeados (distancia con signo) con bisel oscuro y canto metálico; la pantalla se coloca con una **transformación afín medida** (origen en la esquina del contenido claro, eje u del borde superior, eje v del lateral). En B se midió que el lateral izquierdo queda fijo (pendiente −0.333) mientras el borde superior pasa de pendiente 0.315 a 0.13: la afín (con cizalla) reproduce la perspectiva; enderezando el original con ella, el primer y el último cuadro de B coinciden;
  - **espalda del celular** (B y C) procedural: cuerpo, canto, módulo, lentes, flash y, en C, el reflejo con su borde inclinado que avanza.
- **La interfaz** (cómo se resolvió la UI): tres páginas dibujadas **una sola vez en canvas 2D** con texto y rectángulos, en px locales del teléfono, con fuentes de sistema (Segoe UI) y los colores **ya medidos en el video** (que está oscurecido: el blanco de pantalla es `rgb(78,83,130)`, el naranja `rgb(78,45,59)`, el azul de tarjeta `rgb(10,11,41)`):
  - *inicio de sesión*: encabezado oscuro con borde ondulado, logo "Stratis", ilustración simplificada (tablero, tarjeta flotante, dos figuras azules), "Sign in to your account", "Username", "Password", "Forgot password?";
  - *pantalla principal*: barra de estado, logo, "Hello **Oscar**", "Welcome to eStratis", tarjetas con íconos de trazo (lupa con persona, globos, campana con insignia roja, soporte);
  - *nuevo servicio*: círculo lavanda con hojas, mano que sostiene un celular (avatar, barra azul, líneas), el título con "new service" en negrita y "We provide you with the best qualified personnel / for your project. Start your process now.".

  La transición de C muestra las dos páginas en la misma pantalla con desplazamientos medidos por cuadro (la nueva entra de 536 px a 0; la vieja se corre ~270 px y se oscurece un poco). No se usa ningún cuadro del video como textura.
- **Desenfoque**: gaussiano separable con σ = 5.5 px (medido: del 10 % al 90 % en ~14 px en los bordes de los círculos), después un pase final que escala por altura, centra y agrega un tramado de ±0.5/255.

## Mediciones

- **Fondo** `rgb(8,10,37)` en las tres tomas. Media del cuadro: A ≈ (29,33,78), B ≈ (21–26, 23–27, 55–61), C ≈ (42–48, 40–49, 72–85); p99 (suma de canales) ≈ 291–293 en todo el video (el blanco de pantalla).
- **Colores**: pantalla `rgb(78,83,130)`, encabezado `rgb(10,11,41)`, naranja `rgb(78,45,59)`, mancha `rgb(39,47,122)` (borde cian hasta `rgb(44,63,125)`), rojo `rgb(68,28,48)`–`rgb(61,32,58)`, espalda C `rgb(24–31,29–34,55–60)`, lente clara `rgb(53,65,112)`, lente oscura `rgb(12,13,40)`, flash `rgb(69,70,104)`.
- **Toma B**: celular lineal en el tiempo (el borde superior baja 29 px cada 20 cuadros, la pendiente baja 0.0019 por cuadro); círculo chico de (341,79) a (322,194), r ≈ 61–63; círculo derecho con centro en x ≈ 1094, baja de y 92 a 374.
- **Toma C**: la espalda sube 20 px y el teléfono se corre 24 px a la izquierda y crece 2 %, con salida suave cuadrática (2.0 y 2.4 s); el *push* va de 6.27 a 6.77 s; el círculo rojo izquierdo (centro x 133, r 103) sube con y = 494 − 21.4·t − 7.14·t² (t desde el corte); el derecho (r 52) sube 0.6 de eso.

## Cómo usarlo

```bash
cd marketing/estratis-an-ai-platform-for-talent-performance-and-compliance
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1118x460 --tag -seq
node render.mjs --loopcheck
```

`node_modules/` se copió de `../hex-grid`. Para exportar el video, cuando esté afinado y se pida: `npm run render` (1920×790, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `?play` | — | Anima en vivo con `requestAnimationFrame` |
| `?t=2` | 0 | Instante inicial (s) |
| `?blur=5.5` | 5.5 | σ del desenfoque en px de referencia (0 = nítido, útil para revisar la UI) |
| `?step=1` | 1 | 0 = movimiento continuo, sin repetir cuadros como el original |
| `?dim=1` | 1 | Brillo general sobre el fondo |
| `?blobs=1` | 1 | 0 = sin manchas ni círculos |

## Diferencias conocidas

- La UI es una reconstrucción: con el desenfoque del original los textos chicos (formulario, subtítulos) apenas se leen, así que su contenido exacto es aproximado; el logo "Stratis" usa Segoe UI y no la tipografía de la marca; los íconos y las ilustraciones son simplificaciones geométricas.
- La perspectiva de B se aproxima con una afín (los laterales del original convergen un poco).
- La forma de la mancha de abajo a la izquierda en B y de la espalda que la tapa es un ajuste a pocas claves; las metabolas no reproducen el sombreado interno exacto.

## Verificación

- `node render.mjs --loopcheck`: `PSNR t=0 vs t=8.000 … inf` (idénticos). Entre el último cuadro y el primero hay ~15 dB porque ahí está el corte seco de la toma C a la A, igual que en el original.
- Brillo (media RGB y p99 de la suma de canales), réplica / original: 0.5 s (28.7,33.1,77.9; 291) / (28.8,33.2,77.6; 291) · 2.5 s (22.4,24.3,57.0; 291) / (22.5,24.4,57.3; 291) · 4.5 s (27.1,28.3,63.1; 291) / (27.1,28.3,62.5; 293) · 7.5 s (48.5,50.6,86.8) / (47.6,49.1,84.9).
- Máscara de las manchas contra el original: error de 2–4 % del área en la toma A y de 10–15 % en la mancha tapada de B.
