# Interfaz HUD, loop de 8 s

Réplica del banner *Agile Consulting Methodology* (video original de 8 s, 1302×466; los cuadros de referencia están en `ref/`). Es una interfaz tecnológica tipo HUD, muy apagada, pensada para ir detrás de un texto:
- circuitos naranja con quiebres a 45° y nodos brillantes;
- barras de datos verdes;
- matrices de píxeles naranja que aparecen en pares;
- rejillas, marcos con esquinas cortadas y corchetes verdes;
- números flotantes y polvo de datos.

La cámara avanza: cada panel se enciende con un parpadeo, se acerca y se apaga, y el conjunto se reconfigura constantemente. El centro se ve nítido y los lados desenfocados, como en el original.

Sigue el mismo enfoque que `../brain-loop` y `../light-flow`: una sola composición HTML con `window.seek(t)`. Sirve **en vivo en un canvas** (`composition.html?play`) y para **exportar el video** (`render.mjs`, cuadro por cuadro con Chrome headless y ffmpeg).

## Cómo está hecho

- **Three.js en un solo `<canvas>`**, con cámara en perspectiva. Una unidad del mundo equivale a 1 px de referencia en el plano z = 0. El cuadro se escala por altura y se centra.
- **Paneles:** texturas dibujadas una sola vez en canvas 2D (circuitos, marcos, barras, matrices, rejillas, corchetes y números), cada una sobre una mancha elíptica de bruma azul. Se pintan como planos con mezcla aditiva. Hay unos 60 eventos; muchos tienen copias reflejadas hacia los lados, porque el original repite el grupo central casi en espejo. Las matrices siempre van en pares.
- **Tiempo:** cada panel tiene un inicio y una vida propios, y su tiempo local se calcula módulo `DUR`, así que el loop cierra sin costura. Durante su vida, el panel se acerca a la cámara.
- **Polvo de datos:** rayitas que viajan hacia la cámara con un número entero de vueltas por loop; en pantalla se ven como estelas radiales.
- **Posproceso:**
  1. Desenfoque gaussiano separable cuyo radio crece hacia los bordes (hasta ~4 px), para imitar la profundidad de campo sin el efecto de vidrio esmerilado.
  2. Resplandor a 1/4 de resolución.
  3. Composición sobre el fondo `rgb(6,11,37)` (medido en el original), con el contenido a intensidad `dim` = 0.85, más vivo que el original (en el original equivale a ~0.36: su naranja más brillante llega apenas a `rgb(99,72,54)`).

## Cómo usarlo

Requisitos: Node 18+, Google Chrome y `ffmpeg` en el PATH (los dos últimos solo para exportar). Si Chrome no está en `C:/Program Files/Google/Chrome/Application/chrome.exe`, define `CHROME_PATH`.

```bash
cd marketing/hud-loop
npm install

npm run preview        # http://localhost:4173/composition.html?play
npm run stills         # cuadros de control -> out/stills.png
npm run render         # 1920x688, 30 fps, 240 cuadros -> out/hud-loop.mp4
npm run loopcheck      # PSNR entre t=0, el último cuadro y t=8 (debe dar inf)
npm run finalize       # versión web (mp4 + webm), póster y vista previa de 3 loops

# comparar contra el original, aclarado x3 igual que ref/*-x3.png
node render.mjs --stills 1,5.5 --size 1302x466 --tag -x3 --query "x3"
```

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 0.85 | Intensidad del contenido sobre el fondo (más alto = menos apagado) |
| `x3` | — | Vista aclarada ×3, para comparar con `ref/*-x3.png` |
| `blur` | 1 | Desenfoque de los bordes (0 = todo nítido) |
| `bloom` | 1 | Resplandor |
| `density` | 1 | Cantidad de paneles, números y polvo |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 11 | Semilla del azar (otra composición) |
| `t` | 0 | Instante inicial |

`out/` y `node_modules/` no se versionan.
