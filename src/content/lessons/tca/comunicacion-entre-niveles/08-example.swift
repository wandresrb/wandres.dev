case let .camino(.element(id: id, action: .resena(.delegate(.resenaBorrada(resenaID))))):
  // 1. Actualizar la lista que quedó dos niveles más abajo
  for otroID in state.camino.ids {
    state.camino[id: otroID, case: \.listaResenas]?.resenas.remove(id: resenaID)
  }
  // 2. Y sacar al usuario de la pantalla que acaba de dejar de tener sentido
  state.camino.pop(from: id)
  return .none
