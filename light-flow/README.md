# Haz de luz, loop de 14 s

Haz de líneas curvas azules sobre fondo azul noche. Las líneas nacen del borde inferior, juntándose hacia la izquierda, suben y se aplanan hacia arriba a la derecha. Todo se mueve **de abajo hacia arriba**: cada línea sube despacio mientras aparece y se desvanece, y por ella fluye un pulso de luz con una estela larga. La mayoría de los pulsos van a ritmo pausado y ~30 % de las líneas llevan la luz casi al doble de rápido. Es un loop sin costura de 14.000 s: todo depende de `t = segundos / 14`.

Sigue el mismo enfoque que `../brain-loop`: una sola composición HTML con `window.seek(t)`. Sirve **en vivo en un canvas** (`composition.html?play`) y para **exportar el video** (`render.mjs`, cuadro por cuadro con Chrome headless y ffmpeg).

## Cómo está hecho

- **Un solo `<canvas>` con Three.js** (cámara ortográfica). El cuadro de referencia mide 1920×768 (2.5:1) y en el mundo vale 2.5×1 unidades, con y hacia arriba. El cuadro se escala por altura y se centra; en pantallas más angostas se recortan los lados.
- **Líneas:** 200 arcos casi concéntricos, con centro abajo a la derecha y fuera del cuadro (`cx`, `cy`). Los que entran por el borde inferior acercan su punto de entrada hacia la izquierda (`gather`) y se rehacen para conservar su punto más alto; así el haz parece nacer de abajo a la izquierda sin cambiar su forma arriba a la derecha. Cada una es una cinta fina con mezcla aditiva. Su ancho se calcula en píxeles en el shader, así que se ve nítida a cualquier resolución. Algunas están desenfocadas (más anchas y tenues) para dar profundidad. Las de la franja `band` son más brillantes y tiran a cian.
- **Movimiento:** todo ocurre en el vertex shader; el CPU solo actualiza `uT`.
  - *Deriva:* el radio de cada línea crece `rise` a lo largo de su ciclo, con aparición y desvanecimiento suaves (`fract(vida + t)`), así que las líneas suben.
  - *Luz:* un pulso con cabeza brillante y estela recorre cada línea desde su extremo inferior al superior, a su propia velocidad (`speed`; las líneas rápidas, `fast`, van `fastx` veces más rápido). Para que el loop cierre, cada pulso da un número entero de vueltas y su período se estira hasta dar la velocidad pedida.
  - *Ondulación:* cada línea tiene una ondulación leve y periódica.
- **Fondo:** degradado azul noche (más oscuro abajo a la derecha) con bruma sobre la franja brillante y tramado para evitar bandas.

## Cómo usarlo

Requisitos: Node 18+, Google Chrome y `ffmpeg` en el PATH (los dos últimos solo para exportar). Si Chrome no está en `C:/Program Files/Google/Chrome/Application/chrome.exe`, define `CHROME_PATH`.

```bash
cd marketing/light-flow
npm install

npm run preview        # http://localhost:4173/composition.html?play
npm run stills         # cuadros de control -> out/stills.png
npm run render         # 1920x768, 30 fps, 420 cuadros -> out/light-flow.mp4
npm run render:60      # 60 fps
npm run loopcheck      # PSNR entre t=0, el último cuadro y t=14 (debe dar inf)
npm run finalize       # versión web (mp4 + webm), póster y vista previa de 3 loops
```

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dur` | 14 | Duración del loop en segundos (más alto = deriva de las líneas más lenta) |
| `speed` | 1.3 | Velocidad general de la luz (1 = la versión inicial) |
| `fast` | 0.3 | Fracción de líneas con luz rápida |
| `fastx` | 1.9 | Cuántas veces más rápida va la luz en esas líneas |
| `rise` | 0.12 | Cuánto sube cada línea en su ciclo (en altos de cuadro) |
| `flow` | 1 | Brillo del pulso de luz |
| `glow` | 1 | Intensidad del resplandor alrededor de las líneas |
| `n` | 200 | Cantidad de líneas |
| `seed` | 7 | Semilla del azar (otra distribución de líneas) |
| `gather` | 0.55 | Qué tanto se juntan hacia la izquierda los nacimientos en el borde inferior (1 = sin juntar, más bajo = más juntas) |
| `cx`, `cy`, `band` | 2.9, −1.6, 3.2 | Centro de los arcos y radio de la franja brillante |
| `t` | 0 | Instante inicial |

Ejemplo, luz un poco más rápida y más líneas rápidas: `composition.html?play&speed=1.5&fast=0.4`.

## Usarlo en vivo en una página

Sirve la carpeta por HTTP y embebe `composition.html?play` (por ejemplo en un `<iframe>`). Solo necesita Three.js (`node_modules/three/build/three.module.js`, o cambia el import map a un CDN); no carga datos externos. Son ~200 k vértices, así que funciona fluido incluso en equipos modestos.

`out/` y `node_modules/` no se versionan.
