# Ranuras hexagonales que brillan, loop de 8 s

Réplica del banner *Who We Are, Where We Operate, And How We Deliver* (video original de 8 s, 1298×478, en `../original/`; los cuadros de referencia están en `ref/`).

Un **piso fijo de baldosas hexagonales oscuras** (lados horizontales arriba y abajo) visto de frente, con la cámara quieta. **Luces que se mueven por debajo del piso encienden las ranuras** entre baldosas:
- cerca de cada luz, las ranuras brillan en azul, con un núcleo blanco azulado, un halo y una bruma alrededor; según dónde caiga la luz se forman Y, H, anillos o cadenas;
- las ranuras **inclinadas solo se ven en el centro** (x ≈ 300–880); a los lados solo brillan las **horizontales**, en columnas de barras;
- hacia **t = 4 s** el original tiene un **fundido** entre dos tomas: los brillos bajan, se vuelven grisáceos y queda una bruma amplia. Aquí se reproduce igual.

No es el mismo video que `../hex-grid` (*AI Engineering*): aquel tiene celdas ~4 veces más grandes que bajan por la pantalla y se rellenan con vidrio de color. Aquí la rejilla no se mueve y solo brillan las ranuras. Por eso esta réplica no parte de su código, salvo la estructura común (shader de pantalla completa, `window.seek`, scripts de render).

Sigue el mismo enfoque que los demás proyectos de `marketing/`: una sola composición HTML con `window.seek(t)`, **en vivo en un canvas** (`composition.html?play`) y exportable a video (`render.mjs`).

## Cómo está hecho

- **Shader de pantalla completa** (Three.js). Por cada píxel se calculan:
  - la celda hexagonal y la distancia a cada uno de sus 6 lados;
  - la luz que llega a cada lado, tomada en el punto de la ranura más cercano al píxel. Así el halo pertenece a la ranura y no forma discos sueltos.

  Las luces activas (posición, intensidad y radio) llegan como uniforms. Las de los lados se estiran ×2.4 en vertical para formar las columnas de barras.
- **Coreografía medida:** las luces grandes son 31 pistas tomadas del original. Se buscaron los picos de brillo en bloques de 20×20 px cada 0.2 s y se siguieron en el tiempo (`[t, x, y, fuerza]`). De la fuerza salen la intensidad y el radio de cada luz. Encima van 46 luces chicas al azar con semilla (Y, H y anillos sueltos).
- **Baldosas:** fondo plano, con un grano muy leve. Los dos lados superiores inclinados de cada baldosa tienen un borde gris fino (+6 de brillo, a ~5 px de la ranura), como en el original. El lado superior horizontal casi no se ve.
- **Loop:** cada luz tiene su inicio y su vida con tiempo local mod 8 s. Las pistas medidas que cruzan t = 8 continúan en t = 0, así que el loop cierra sin costura.

## Mediciones del original

- **Rejilla:** se ajustó a la mediana de los 80 cuadros (10 fps): lado de 58.5 px y una celda con centro en (650, 165). Son ~14.7 columnas de ancho y ~4.7 filas de alto. La cámara no se mueve: el desplazamiento medido entre cuadros es 0 px en todo el video.
- **Colores:** fondo `rgb(7,9,34)` (mediana `rgb(8,10,35)`); ranura apagada `rgb(2,5,33)`. El núcleo encendido llega a `rgb(58–70, 72–85, 128–140)`. El halo pasa por `rgb(7,36,106)` a 6 px y `rgb(8,15,50)` a 14 px; un núcleo mide ~7 px de ancho.
- **Cuánto brilla:** ~36–41 de las ~205 aristas del cuadro están encendidas a la vez (núcleo > 60): 23 % de las horizontales en todo el ancho y ~30 % de las inclinadas, solo en el centro. Cada arista dura encendida 0.5–2.7 s (mediana ~1.4 s).
- **Ritmo:**
  - siempre hay una mancha fuerte en el centro, que deriva ~70 px/s y se relevan unas a otras: (670,210) de 7.6 a 1.4 s, (630,110) de 1.6 a 3.2 s, (770,360) de 2.4 a 3.4 s, (750,270) de 4.4 a 6.4 s y (790,30) de 6 a 7.6 s;
  - los lados tienen columnas de barras que van y vienen;
  - de 3.6 a 4.4 s está el fundido: casi ninguna arista pasa de 60, pero la bruma se mantiene.
- **Brillo por segundo (original → réplica)**, media de luminancia y p99:

  | t | Original | Réplica |
  |---|---|---|
  | 0 | 14.5 / 71 | 14.6 / 71 |
  | 1 | 15.2 / 75 | 15.5 / 75 |
  | 2 | 15.6 / 79 | 15.1 / 78 |
  | 3 | 15.2 / 75 | 15.1 / 74 |
  | 4 | 15.0 / 44 | 14.3 / 42 |
  | 5 | 14.5 / 73 | 15.3 / 74 |
  | 6 | 13.5 / 69 | 14.9 / 75 |
  | 7 | 14.4 / 71 | 14.3 / 73 |

## Cómo usarlo

```bash
cd marketing/who-we-are-where-we-operate-and-how-we-deliver
npm install
npm run preview        # http://localhost:4173/composition.html?play

# comparar la secuencia contra el original (ref/ref-sheet.png)
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1298x478 --tag -seq
node render.mjs --loopcheck
```

Para exportar el video, cuando esté afinado: `npm run render` (1920×708, 30 fps) y `npm run finalize`. Requiere Google Chrome y `ffmpeg` en el PATH.

## Parámetros

Se pasan por URL o con `render.mjs --query "..."`.

| Parámetro | Por defecto | Qué hace |
|---|---|---|
| `dim` | 1 | Intensidad de los brillos (menos de 1 = más apagado) |
| `tracks` | 1 | Intensidad de las luces medidas del original (0 = solo las del azar) |
| `density` | 1 | Cantidad de luces chicas al azar |
| `dip` | 1 | Fundido de t = 4 s (0 = sin fundido) |
| `rim` | 1 | Bordes grises de las baldosas |
| `dur` | 8 | Duración del loop en segundos |
| `seed` | 7 | Semilla del azar (otra distribución de luces chicas) |
| `t` | 0 | Instante inicial |

## Diferencias que siguen abiertas

- En el original las ranuras tienen volumen: la luz sale de un lado del bisel y la baldosa tapa parte del núcleo, con muescas en los vértices. Aquí la ranura es plana y simétrica.
- Las luces chicas al azar no repiten las manchas débiles del original una por una; solo su cantidad y su tamaño. Por eso hay segundos con algunas aristas encendidas de más o de menos (t = 7: 21 contra 30).
- En el fundido de t = 4 s la réplica queda ~0.7 de luminancia media por debajo, porque la doble imagen del original deja una bruma más pareja.
- A t = 6 la réplica queda un poco más brillante (media 14.9 contra 13.5).

`out/` y `node_modules/` no se versionan.
