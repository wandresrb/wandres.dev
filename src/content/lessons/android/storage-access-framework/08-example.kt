val hijos = DocumentsContract.buildChildDocumentsUriUsingTree(
    arbol,
    DocumentsContract.getTreeDocumentId(arbol),
)

contentResolver.query(
    hijos,
    arrayOf(
        DocumentsContract.Document.COLUMN_DOCUMENT_ID,
        DocumentsContract.Document.COLUMN_DISPLAY_NAME,
        DocumentsContract.Document.COLUMN_MIME_TYPE,
        DocumentsContract.Document.COLUMN_SIZE,
    ),
    null, null, null,
)?.use { c -> while (c.moveToNext()) { /* una sola llamada para todo */ } }
