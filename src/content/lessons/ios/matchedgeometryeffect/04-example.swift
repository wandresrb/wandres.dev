LazyVGrid(columns: columnas) {
    ForEach(fotos) { foto in
        Miniatura(foto: foto)
            .matchedGeometryEffect(id: foto.id, in: ns,
                                   isSource: abierta == nil)
            .onTapGesture { withAnimation(.snappy) { abierta = foto } }
    }
}

if let foto = abierta {
    Detalle(foto: foto)
        .matchedGeometryEffect(id: foto.id, in: ns, isSource: false)
        .onTapGesture { withAnimation(.snappy) { abierta = nil } }
}
