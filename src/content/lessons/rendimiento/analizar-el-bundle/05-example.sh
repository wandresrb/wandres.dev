# Duplicados: lo primero que hay que mirar en un bundle sospechoso
npm ls --all react
npm ls --all lodash

# O directamente sobre el arbol instalado
npm dedupe --dry-run
