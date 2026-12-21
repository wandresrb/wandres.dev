// Del lado declarativo: el arrastre convive con el desplazamiento de la lista
List(elementos) { elemento in
    FilaView(elemento: elemento)
        .simultaneousGesture(
            DragGesture(minimumDistance: 20)
                .onChanged { desplazamiento = $0.translation.width }
        )
}
