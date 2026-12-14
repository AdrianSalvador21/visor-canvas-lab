# Banners animados de Stratis

Cada banner es una réplica en **Three.js sobre un solo canvas** de un video original de 8 s. Cada uno vive en su propia carpeta (`light-flow/`, `hud-loop/`, `hex-grid/`, …), con una `composition.html` determinista (`window.seek(t)`) que sirve en vivo y para exportar video. Los detalles de cada proyecto están en su propio README.

## Visor: todos los banners desde un solo servidor

```bash
cd marketing
npm run preview        # http://localhost:4180/
```

El visor (`index.html`) carga todos los proyectos sin levantarlos uno por uno. Tiene tema claro: barra superior con el logo de Stratis (`assets/stratis-logo.png`), la lista de banners a la izquierda y el banner con sus controles al centro.
- **Lista** de los 31 banners, con buscador. Un banner sin réplica lleva la etiqueta "pendiente".
- **Modos:**
  - **Canvas** (por defecto): la réplica en vivo.
  - **Comparar:** la réplica y el video original uno encima del otro, a la proporción del banner. El original corre en loop continuo: se descarga completo antes de reproducirse y, si se traba, se reanuda solo.
  - Un banner pendiente muestra su original.
- **Teclado:** `←` `→` cambian de banner; `1` canvas, `2` comparar; `F` pantalla completa; `H` muestra u oculta la lista.
- **URL:** la selección queda en la URL (`#hex-grid/compare`), así que se puede compartir o recargar sin perderla. Si no hay selección en la URL, abre la última vista.
- **Abrir solo** abre la composición sola en otra pestaña, donde aceptan sus parámetros (`?dim=…`, `?x3`, etc.).

Los **videos originales** viven en `original/` (versionados en el repo, con el mismo nombre de archivo que en `banners.json`). Si esa carpeta no existe, el servidor los lee de `STRATIS_VIDEOS`, por defecto `~/Downloads/Videos Stratis`:

```powershell
$env:STRATIS_VIDEOS = "D:\ruta\a\Videos Stratis"; npm run preview
```

Cada proyecto conserva su propio `npm run preview` (puerto 4173) y sus scripts de render (`render.mjs`, `finalize.mjs`). El visor no los reemplaza.

## Publicar en Vercel

El visor se publica como sitio estático (sin framework):

1. Importar el repo en [vercel.com](https://vercel.com/new), o correr `npx vercel` desde `marketing/`. La configuración está en `vercel.json`: `npm install` y `npm run build`, y publica `dist/`.
2. `npm run build` (`build.mjs`, Node puro) arma `dist/` con el visor, `banners.json`, `original/` y, por cada proyecto, solo `composition.html` y los archivos que carga, más `node_modules/three/build/three.module.js` copiado del `three` de la raíz.
3. Los originales del modo Comparar salen de `original/`.

Para probarlo local: `npm install && npm run build` y servir `dist/` con cualquier servidor estático.

## Manifiesto: `banners.json`

La lista de banners del visor. Cada entrada tiene:
- `id`: va en la URL;
- `title`;
- `original`: el archivo en `original/` (o en `STRATIS_VIDEOS`);
- `project`: la carpeta con `composition.html`, o `null` si está pendiente.

**Al terminar un banner nuevo**, se crea su carpeta y se pone su nombre en `project`. `npm run status` lista qué está hecho y qué falta.

Los primeros seis se hicieron a mano y tienen nombre propio:

| Banner | Proyecto |
|---|---|
| Accelerating KYC Validations For A Global Financial Services Company | `light-flow` |
| Agile Consulting Methodology | `hud-loop` |
| AI Delivery Teams | `data-tunnel` |
| AI Engineering | `hex-grid` |
| AI Studios | `ai-tunnel` |
| The Stratis QA AI Methodology (cerebro; su video no está en la carpeta) | `brain-loop` |

Los otros 25 tienen su carpeta con el mismo `id` del manifiesto (por ejemplo, `banking/` o `managed-qa-and-test-automation/`). **Los 31 banners tienen réplica.** Cada carpeta tiene su README con las mediciones del original, los parámetros por URL y las diferencias que quedan abiertas. La guía común del proceso está en [`GUIA-REPLICA.md`](GUIA-REPLICA.md).

## Cómo se hace cada banner (mismo enfoque en todos)

1. Sacar cuadros del original con ffmpeg (hoja de contacto, tiras de tiempo), medir la paleta y, si hace falta, la velocidad. Los cuadros quedan en `<proyecto>/ref/`.
2. Copiar `serve.mjs`, `render.mjs`, `finalize.mjs`, `.gitignore` y `package.json` de un proyecto existente, ajustando el tamaño y los nombres.
3. Escribir `composition.html`: Three.js, un loop que cierre sin costura y parámetros por URL.
4. Comparar con cuadros fijos contra `ref/` (`node render.mjs --stills … --size <ancho>x<alto>`) y afinar en el visor.
5. Exportar el mp4 (`npm run render` y `npm run finalize`) **solo cuando se pida**.
