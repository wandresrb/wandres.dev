# 1. de la gramatica a las tablas en C
tree-sitter generate

# 2. de las tablas a la biblioteca dinamica
cc -shared -fPIC -Os -I src \
   src/parser.c src/scanner.c \
   -o parser.so

# 3. probar el resultado sobre un archivo real
tree-sitter parse ejemplo.rs
