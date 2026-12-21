# Dos programas independientes, cada uno con su propio fichero
elm make src/Publico.elm --optimize --output=publico.js
elm make src/Panel.elm --optimize --output=panel.js

# Comparar siempre la cifra comprimida, que es la que se descarga
for f in publico panel; do printf "%s: " "$f"; gzip -9 -c "$f.js" | wc -c; done
