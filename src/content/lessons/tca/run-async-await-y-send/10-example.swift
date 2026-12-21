return .run { send in
  try await withThrowingTaskGroup(of: Void.self) { grupo in
    for id in ids {
      grupo.addTask {
        await send(.detalle(id, try await api.detalle(id)))
      }
    }
    try await grupo.waitForAll()
  }
}
