FlujoHorizontal(espaciado: 6) {
    ForEach(etiquetas, id: \.self) { texto in
        Text(texto).padding(6).background(.quaternary, in: Capsule())
    }
}
