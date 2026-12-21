List(items) { ItemRow(item: $0) }
    .refreshable {
        await recargar()      // el spinner vive lo que viva este await
    }
