func titulares(de fuente: Noticias) -> some AsyncSequence<Titular, Never> {
    fuente.filter { $0.idioma == "es" }
          .compactMap { $0.titular }
}
