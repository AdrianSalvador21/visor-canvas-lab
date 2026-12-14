cd "/c/Users/Adrian Salvador/Documents/projects/stratis-workspace/marketing/privacy-policy"
node render.mjs --stills 0,1,2,3,4,5,6,7 --size 1306x478 --tag -seq --query "$1" 2>&1 | grep -v "404\|stills ok"
ffmpeg -y -loglevel error -i out/stills-seq.png -i ref/ref-sheet.png -filter_complex "[0]scale=1300:-1[a];[1]scale=1300:-1[b];[a][b]vstack" out/cmp-seq.png
