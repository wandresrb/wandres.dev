observe { [weak self] in
  guard let self else { return }
  if campo.text != store.texto { campo.text = store.texto }
  interruptor.isOn = store.notificaciones
}

@objc private func textoCambio() {
  store.send(.textoCambio(campo.text ?? ""))
}
