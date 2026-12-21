git bisect start
git bisect bad                 # la versión actual falla
git bisect good v7.0           # esta versión funcionaba
# git te va dando commits intermedios; compilas, pruebas, y marcas:
git bisect good   # o  git bisect bad
# … repite ~log2(N) veces hasta que git señala el commit exacto …
git bisect reset
