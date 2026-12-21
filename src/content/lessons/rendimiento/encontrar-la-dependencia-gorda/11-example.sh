npm run build && node scripts/tamanos.mjs > /tmp/antes.txt
npm i la-biblioteca
# úsala de verdad en el sitio donde iria
npm run build && node scripts/tamanos.mjs > /tmp/despues.txt
diff /tmp/antes.txt /tmp/despues.txt
