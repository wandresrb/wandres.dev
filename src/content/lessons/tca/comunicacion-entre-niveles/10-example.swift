await store.send(.camino(.element(id: 3, action: .resena(.delegate(.resenaBorrada(rid)))))) {
  $0.camino[id: 1, case: \.listaResenas]?.resenas.remove(id: rid)
  $0.camino.pop(from: 3)
}
