TimelineView(.animation) { contexto in
    let t = contexto.date.timeIntervalSinceReferenceDate

    contenido.visualEffect { vista, proxy in
        vista.colorEffect(
            ShaderLibrary.brilloBarrido(
                .float(t),
                .float2(proxy.size),
                .float(reducirMovimiento ? 0 : 1)
            )
        )
    }
}
