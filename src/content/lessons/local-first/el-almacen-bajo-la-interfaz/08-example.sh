cd /tmp/almacen

# 1. El contenido entra en el almacen y devuelve su direccion
BLOB=$(echo "hola" | git hash-object -w --stdin)

# 2. Un listado que asocia un nombre a esa direccion
git update-index --add --cacheinfo 100644,$BLOB,saludo.txt
ARBOL=$(git write-tree)

# 3. Un registro historico que apunta a ese listado
COMMIT=$(git commit-tree $ARBOL -m "primero")

# 4. Un puntero mutable que apunta a ese registro
git update-ref refs/heads/main $COMMIT

git log --oneline
git cat-file -p HEAD
