cd /tmp/almacen
echo "hola" > saludo.txt
mkdir -p doc && echo "notas" > doc/leeme.md
git add . && git commit -q -m "dos ficheros"

# El arbol de la revision actual, con su entrada de subarbol
git cat-file -p 'HEAD^{tree}'

# Todo el arbol de forma recursiva, incluyendo los subarboles
git ls-tree -r -t HEAD
