// Origen: inicia el arrastre con una pulsacion larga y ofrece el dato
Modifier.dragAndDropSource {
    detectTapGestures(onLongPress = {
        startTransfer(
            DragAndDropTransferData(
                ClipData.newPlainText("etiqueta", texto),
            ),
        )
    })
}

// Destino: declara que acepta y reacciona a los eventos
Modifier.dragAndDropTarget(
    shouldStartDragAndDrop = { evento ->
        evento.mimeTypes().contains(ClipDescription.MIMETYPE_TEXT_PLAIN)
    },
    target = remember {
        object : DragAndDropTarget {
            override fun onDrop(event: DragAndDropEvent): Boolean {
                soltar(event.toAndroidDragEvent().clipData.getItemAt(0).text.toString())
                return true
            }
            override fun onEntered(event: DragAndDropEvent) { resaltado = true }
            override fun onExited(event: DragAndDropEvent) { resaltado = false }
        }
    },
)
