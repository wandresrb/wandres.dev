struct Arrastrable: View {
    @State private var posicion = CGSize.zero
    @GestureState private var arrastre = CGSize.zero

    var body: some View {
        Circle()
            .frame(width: 80, height: 80)
            .offset(x: posicion.width + arrastre.width,
                    y: posicion.height + arrastre.height)
            .gesture(
                DragGesture()
                    .updating($arrastre) { valor, estado, _ in
                        estado = valor.translation      // mientras arrastras
                    }
                    .onEnded { valor in
                        posicion.width += valor.translation.width
                        posicion.height += valor.translation.height
                    }
            )
    }
}
