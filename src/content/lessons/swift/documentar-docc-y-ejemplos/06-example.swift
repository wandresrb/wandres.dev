// Snippets/BusquedaBasica.swift
import MiPaquete

let indice = Indice(documentos: documentos)
// snippet.hide
assert(!indice.esVacio)
// snippet.show
let resultados = try indice.buscar("swift", limite: 10)
print(resultados.count)
