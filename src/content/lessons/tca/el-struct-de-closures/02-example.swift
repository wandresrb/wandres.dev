protocol ClienteArticulos {
  func cargar() async throws -> [Articulo]
  func guardar(_ articulo: Articulo) async throws
}

struct ClienteArticulosLive: ClienteArticulos { /* red de verdad */ }
struct ClienteArticulosMock: ClienteArticulos { /* datos fijos */ }
struct ClienteArticulosFallo: ClienteArticulos { /* siempre lanza */ }
