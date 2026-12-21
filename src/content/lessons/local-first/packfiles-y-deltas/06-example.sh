# Dos parametros gobiernan la busqueda
git repack -a -d --window=50 --depth=50

# Persistirlos para este repositorio
git config pack.window 50
git config pack.depth 50
