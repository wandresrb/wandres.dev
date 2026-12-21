# Historial legible desde la etiqueta anterior, sin ruido de fusiones.
ANTERIOR=$(git describe --tags --abbrev=0 --match 'v*' HEAD^)
git log --no-merges --pretty=format:'- %s (%an)' "$ANTERIOR"..HEAD > notas-internas.txt

echo "Compilacion $BUILD desde $ANTERIOR" | cat - notas-internas.txt > notas.txt
