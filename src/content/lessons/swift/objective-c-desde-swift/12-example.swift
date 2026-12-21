boton.addTarget(self, action: #selector(pulsar), for: .touchUpInside)
observacion = objeto.observe(\.estado) { obj, _ in print(obj.estado) }
