// Ruta caliente: merece tipo concreto y cuerpo pequeno
@inline(__always)
func acumular(_ v: inout Double, _ x: Double) { v += x }

// Ruta fria de configuracion: el existencial es mas legible y no cuesta nada medible
func registrar(_ destinos: [any Destino]) { destinos.forEach { $0.abrir() } }
