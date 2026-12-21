let configuracion = URLSessionConfiguration.background(withIdentifier: "com.miapp.transferencias")
configuracion.isDiscretionary = true              // el sistema elige el mejor momento
configuracion.sessionSendsLaunchEvents = true     // relánzame para entregar el resultado
configuracion.timeoutIntervalForResource = 24 * 60 * 60

let sesion = URLSession(configuration: configuracion,
                        delegate: CoordinadorTransferencias.compartido,
                        delegateQueue: nil)
