# Pares réplica/original a resolución completa (recortados a x 0..1000) para t = 0, 2, 4, 6 -> out/pares.png
cd "/c/Users/Adrian Salvador/Documents/projects/stratis-workspace/marketing/privacy-policy"
node render.mjs --stills 0,2,4,6 --size 1306x478 --tag -p --query "$1" 2>&1 | grep -v "404\|stills ok\|escena"
V="/c/Users/Adrian Salvador/Downloads/Videos Stratis/Banner Privacy Policy.mp4"
for t in 0 2 4 6; do ffmpeg -y -loglevel error -ss $t -i "$V" -frames:v 1 out/o-$t.png; done
ffmpeg -y -loglevel error -i out/still-p-0.png -i out/o-0.png -i out/still-p-2.png -i out/o-2.png -i out/still-p-4.png -i out/o-4.png -i out/still-p-6.png -i out/o-6.png -filter_complex "[0][1][2][3][4][5][6][7]vstack=8,crop=1000:ih:0:0,scale=700:-1" out/pares.png
