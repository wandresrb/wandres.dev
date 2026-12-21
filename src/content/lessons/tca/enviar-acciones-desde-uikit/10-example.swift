@objc private func refrescarTirado() {
  Task { [weak self] in
    await self?.store.send(.refrescarTirado).finish()
    self?.refrescar.endRefreshing()
  }
}
