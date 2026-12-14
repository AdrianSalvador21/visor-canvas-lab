#!/bin/sh
# render de calibración + comparación por bandas (correr desde la carpeta del proyecto; requiere out/all.rgb, ver README)
cd "$(dirname "$0")/.."
ST=${1:-2}
T=$(node -e "const a=[];for(let k=0;k<40;k+=$ST)a.push(+((6*k+2)/30).toFixed(4));console.log(a.join(','))")
node render.mjs --stills $T --size 1302x478 --tag -cal $2 2>&1 | grep -v "404\|stills ok\|escena"
node analisis/calib.cjs $ST
