// callback que llega en una cola arbitraria
sesion.completionHandler = { resultado in
    self.estado = .exito(resultado)     // mutación fuera del actor
}
