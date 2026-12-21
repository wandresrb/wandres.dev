mkdir /tmp/almacen && cd /tmp/almacen
git init -q -b main
git config user.email "tu@ejemplo.org"
git config user.name "Tu Nombre"

# Guardar contenido en el almacen sin tocar el arbol de trabajo
echo "hola" | git hash-object -w --stdin
# 5c1b14949828006ed75a3e8858957f86a2f7e2eb

ls .git/objects/5c/
# 1b14949828006ed75a3e8858957f86a2f7e2eb
