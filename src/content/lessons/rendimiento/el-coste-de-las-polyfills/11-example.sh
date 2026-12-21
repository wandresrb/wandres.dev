npm run build && node scripts/tamanos.mjs > /tmp/antes.txt
# edita browserslist al objetivo moderno
npm run build && node scripts/tamanos.mjs > /tmp/despues.txt
diff -u /tmp/antes.txt /tmp/despues.txt
