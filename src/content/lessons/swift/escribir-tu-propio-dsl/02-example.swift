indirect enum Nodo {
    case texto(String)
    case elemento(etiqueta: String, atributos: [String: String], hijos: [Nodo])
}
