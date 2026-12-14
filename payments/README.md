# Payments, loop de 8 s

Réplica del banner *Payments*. El video original dura 8 s, mide 1282×478 y va a 30 fps. Los cuadros de referencia están en `ref/`.

Sobre una **rejilla violeta fija** se ven **alfileres de datos en 3D**. Cada alfiler tiene una cabeza elíptica, un tallo largo hacia abajo y una cifra a la derecha. Las cifras están **en planos 3D vistos de lado**: la fila baja hacia la derecha y los dígitos se ven estrechos por el escorzo.
- Los alfileres cercanos al foco son **blancos o ámbar y nítidos**, con un contorno oscuro alrededor de la cifra y de la cabeza.
- Los del fondo son **rojos o magenta y desenfocados**, con tallos anchos que forman la bruma roja del cuadro.

La cámara **sube y baja como una grúa**, en un vaivén de ida y vuelta. Los alfileres se desplazan a lo largo de su tallo, y los cercanos van más rápido que los lejanos (paralaje). El video está armado con **tres tomas de la misma escena unidas por fundidos cruzados**.

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Lo que se midió en el original

- **Sin cuadros repetidos.** Los 240 cuadros son distintos, así que el fps efectivo es 30. El loop cierra sin corte: la diferencia entre el cuadro 239 y el 0 es como la de dos cuadros consecutivos.
- **La rejilla no se mueve.** Su mediana temporal coincide con cualquier cuadro, y la posición de las líneas es constante en los 8 s. Se detectaron dos familias de líneas con una transformada de Hough sobre el mínimo temporal de 60 cuadros, y se ajustó una homografía a sus 20 intersecciones, con un error máximo de 1.6 px.
  - Familia 1 (sube hacia la derecha, unos 37°): pico +(13, 1, 32) sobre el fondo y sigma de unos 5 px.
  - Familia 2 (baja hacia la derecha, unos 21°): pico +(9, 0, 19) y sigma de unos 7 px.
  - Los nodos son la suma de las dos familias, unos (27, 10, 85).
- **Fondo** `rgb(7,8,34)`. El original es muy oscuro: ningún canal pasa de ~95–100.
  - Media del cuadro: (20.7, 10.8, 44.8). Luma: p50 13.5 y p99 ~40–67.
  - Cabezas blancas: unos (88, 85, 98). Cifras naranjas: unos (93, 60, 46).
  - Tallos rojos: suben el rojo (+40–60) y casi nada el verde, por ejemplo (64, 8, 43). Los desenfocados suman unos +(15–20, 0, 5) en franjas de 10 a 25 px.
- **Dirección del movimiento.** Los tallos convergen hacia abajo, con una pendiente de 0.17 a la izquierda y de 0.04 a la derecha. Su punto de fuga queda en (1480, 8000). Las cabezas se mueven justo a lo largo de esa dirección, como corresponde a una cámara que sube y baja.
- **Cifras en perspectiva** (recortes ampliados ×3–×5 de "946 / 280" en t = 0, "7979 / 5500" en t = 7.5 y "719", "137 / 351" en t = 5.5):
  - La fila de dígitos **baja hacia la derecha** con pendiente 0.35–0.43 (~19–23°) en todo el cuadro, la misma que la familia 2 de la rejilla (0.37–0.39). Su punto de fuga es el de esa familia, en (−10710, −4148).
  - Los trazos verticales de los dígitos **no se inclinan respecto del tallo**: siguen al punto de fuga de los tallos. No hay cizalla en cursiva.
  - **Escorzo:** un "0" mide ~0.47–0.62 de ancho por alto (17–21 px por 33–38 px en los más cercanos), y en Century Gothic de frente mide ~0.85. Eso da un escorzo de ~0.55–0.6, como un plano girado unos 55° respecto de la cámara.
  - **Espaciado:** de un dígito al siguiente hay 0.5–0.73 veces su alto ("719" 0.51, "946" 0.73, "5500" 0.72).
  - **Tamaño:** los nítidos miden 28–37 px de alto y los rojos lejanos 18–23 px, con su desenfoque incluido. Dentro de una misma cifra no se mide un cambio de tamaño apreciable: la perspectiva es de lente larga.
  - **Posición:** el centro del primer dígito queda a +24–29 px a la derecha y +9–11 px abajo del centro de la cabeza.
  - **Tipografía:** sans geométrica de peso medio a negrita, con un contorno oscuro fino y algo suave.
  - **Color** (sin aclarar): cifras ámbar, por ejemplo "719" con p99 (77, 49, 68) y máximo (81, 61, 73); blancas, como "5500", hasta (88, 90, 133); las rojas lejanas con p90 (65, 8, 37) y p99 (85, 46, 43).
- **Ritmo: tres tomas con fundido cruzado.** Al seguir cabezas blancas cuadro a cuadro, cada toma resulta ser un vaivén **simétrico en el tiempo** alrededor de su punto alto. Por ejemplo, en la toma A el alfiler de x ≈ 1167 está en y = 377 en t = 6.3 y en y = 368 en t = 1.2 (centro 7.75).
  - El desplazamiento sigue y ≈ k·τ² cerca del centro: k ≈ 190 px/s² para el alfiler más cercano y 50–130 para los demás. A unos 2 s del centro la velocidad se satura, en ~180–550 px/s según la profundidad.
  - **Toma A:** centro en 7.75 s. Entra de 4.9 a 6.3, sube y se frena, queda casi quieta de 7.5 a 0.3, vuelve a bajar acelerando y sale de 1.4 a 2.2.
  - **Toma B:** centro en ~4.1 s. Entra de 1.5 a 2.1, sube y se frena, y se funde de 3.2 a 4.8. Hacia t = 4.2 casi no queda nada nítido: el p99.9 del brillo baja de 84 a 37.
  - **Toma C:** centro en 5.5 s. Entra de 3.2 a 4.8, sube, queda quieta de 5.3 a 5.8 y vuelve a bajar mientras se funde, de 6.0 a 6.9.
  - No es un loop de ida y vuelta completo: t y 8 − t no coinciden. Lo simétrico es cada toma.

## Cómo está hecho

- **Fondo y rejilla en un shader de pantalla completa.** Por cada píxel se aplica la homografía inversa y se calcula la distancia en px a la línea entera más cercana de cada familia, con el gradiente analítico. Cada línea es un resplandor gaussiano con una falda muy tenue. Lleva tramado de ±0.5/255 contra las bandas.
- **Alfileres en un solo `InstancedMesh` de quads** (tallo, cabeza y cifra), ordenados de atrás hacia adelante con mezcla premultiplicada.
  - Los tallos son aditivos: perfil gaussiano más un halo, que se desvanece hacia abajo.
  - Las cabezas son elipses con contorno oscuro.
  - Las cifras salen de un atlas en canvas 2D dibujado una sola vez, **de frente**, en Century Gothic negrita con espaciado de 7 px: el canal R guarda la cifra y el G su contorno.
  - **Cada cifra es un plano 3D girado, proyectado con perspectiva.** No es un sprite de frente. El quad de la cifra se lleva a pantalla con una homografía M = [α·VPh | β·VPv | A], la proyección de un plano que contiene dos direcciones 3D:
    - la horizontal de la fila, que fuga al punto de fuga de la familia 2 de la rejilla;
    - la vertical, que fuga al punto de fuga de los tallos.

    α fija el escorzo (`squash` = 0.58 del ancho de frente) y β el alto del dígito. El vertex shader pasa la coordenada homogénea w al clip, así que la textura se interpola con corrección de perspectiva. Así la fila baja ~21° hacia la derecha, los dígitos se estrechan y se inclinan igual que su alfiler, y crecen un poco hacia el extremo más cercano.
  - El atlas usa filtrado anisótropo, porque se muestrea comprimido en una sola dirección. El desenfoque de las cifras lejanas usa el sesgo del mipmap, sin `shadowBlur` ni `filter`: 0.9 para las nítidas, que en el original también son algo suaves, y 0.6 + log2(1 + 1.6·b) para las lejanas.
- **Profundidad.** Los alfileres nítidos están entre z = 5.5 y 16; los lejanos, entre 16 y 36, con un desenfoque de 1.5 + 4.5·ln(z/16) px.
  - El movimiento escala como 10/z y el tamaño como (10/z)^0.45, una escala atenuada para que las cifras lejanas se sigan leyendo.
  - Hay unos 8 alfileres nítidos y 75 lejanos visibles por toma. Van en grupos de 1 a 5 sobre la retícula del piso (filas en las dos direcciones de la rejilla, como el "7979 / 5500" del original). El 35 % de los grupos lejanos se junta en zonas densas.
- **Vaivén:** desplazamiento = 105·(10/z)·g(τ), con g(τ) = 2(1 − cos 0.71τ)/0.71² (≈ τ² cerca del centro).
- **Fundidos:** cada toma tiene una envolvente en su tiempo local. Si los pesos suman más de 1, se normalizan.
- **Loop sin costura:** el tiempo local de cada toma es (t − centro), envuelto en ±4 s, así que t = 8 es idéntico a t = 0. Todo el azar sale de `mulberry32` con semilla.
- Un cuadro a 1920×716 tarda ~1.3–2 s en Chrome headless (SwiftShader), con la captura PNG incluida.

## Cómo usarlo

```bash
cd marketing/payments
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1282x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×716, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH. `node_modules/` se copió de `../hex-grid`.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de los alfileres (0 = solo fondo y rejilla) |
| `grid` | 1 | Intensidad de la rejilla |
| `density` | 1 | Cantidad de alfileres |
| `speed` | 1 | Amplitud del vaivén de la grúa |
| `blur` | 1 | Desenfoque de los alfileres lejanos |
| `shots` | ABC | Tomas que se muestran (p. ej. `A` para ver solo la toma A) |
| `squash` | 0.58 | Escorzo de las cifras: ancho en pantalla respecto del de frente (1 = de frente) |
| `track` | 7 | Espaciado entre dígitos en el atlas (px, con letra de 32 px) |
| `seed` | 1 | Semilla del azar (otra distribución de alfileres y cifras) |
| `dur` | 8 | Duración del loop en segundos |
| `t` | 0 | Instante inicial |
| `play` | — | Anima en vivo con `requestAnimationFrame` |

## Diferencias abiertas (cifras)

- **Ángulo del plano:** es el mismo para todas las cifras. En el original varía un poco: la pendiente va de 0.30 a 0.43 según la cifra.
- **Contorno oscuro:** rodea todo el dígito y es algo más grueso a los lados. En el original se ve sobre todo arriba y abajo de cada trazo.
- **Color de las cifras nítidas:** son algo más saturadas y contrastadas que en el original. Allí se ven más apagadas, por la compresión del video y un poco de bruma.
- **Las cabezas y los tallos no se tocaron.** Las cabezas siguen siendo más redondas y amarillas que las elipses blancas y estrechas del original.

`out/` y `node_modules/` no se versionan.
