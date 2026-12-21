struct MiDoc: WritableDocument, ReadableDocument {
    var texto: String
    // lectura/escritura asíncrona con Subprogress para mostrar progreso
}
