func publicar(_ borrador: Borrador?) throws {
    guard let borrador,
          let titulo = borrador.titulo,
          !titulo.isEmpty,
          borrador.palabras >= 300
    else { throw PublicacionError.incompleto }

    guard case .revisado(let revisor) = borrador.estado else {
        throw PublicacionError.sinRevisar
    }

    almacen.publicar(borrador, titulo: titulo, revisadoPor: revisor)
}
