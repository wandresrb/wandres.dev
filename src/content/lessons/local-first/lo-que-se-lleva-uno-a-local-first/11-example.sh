# Historia completa por omision, y la alternativa parcial
git clone --filter=blob:none /tmp/otro-repo copia-ligera

# La capa mutable rechaza en lugar de converger
git push --force-with-lease origin main
