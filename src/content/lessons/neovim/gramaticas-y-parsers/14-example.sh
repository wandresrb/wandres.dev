# Que tipos de nodo existen y con que campos
jq 'map(select(.named)) | .[0:5]' node-types.json

# Comprobar el rendimiento de la gramatica sobre un corpus
tree-sitter parse --stat "src/**/*.rs"
