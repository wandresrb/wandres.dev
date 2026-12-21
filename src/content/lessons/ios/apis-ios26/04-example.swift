@State private var items = ["Uno", "Dos", "Tres"]

List {
    ForEach(items, id: \.self) { Text($0) }
        .onMove { origen, destino in
            items.move(fromOffsets: origen, toOffset: destino)
        }
}
