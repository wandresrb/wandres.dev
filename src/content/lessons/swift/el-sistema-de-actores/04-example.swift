func resolve<Act>(id: ActorID, as tipo: Act.Type) throws -> Act? {
    guard id.sistema == self.identificador else { throw Fallo.identidadAjena }
    guard let vivo = registro[id] else { return nil }   // nil: sera un proxy
    guard let tipado = vivo as? Act else { throw Fallo.tipoIncompatible }
    return tipado
}
