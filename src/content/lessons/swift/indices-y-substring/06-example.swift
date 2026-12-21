func extraerTitulo(de documento: String) -> Substring {
  documento.prefix(while: { $0 != "\n" })   // retiene todo el documento
}

func extraerTituloSeguro(de documento: String) -> String {
  String(documento.prefix(while: { $0 != "\n" }))   // copia y libera
}
