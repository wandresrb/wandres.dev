# El identificador de una confirmacion es el resumen de su contenido
git cat-file -p HEAD          # muestra el arbol raiz y los padres
git cat-file -p HEAD^{tree}   # el arbol lista resumenes por entrada

# Lo unico mutable del sistema son las referencias
cat .git/refs/heads/main      # un fichero con un resumen dentro
