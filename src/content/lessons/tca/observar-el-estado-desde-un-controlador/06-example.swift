observe { [weak self] in
  guard let self else { return }
  UIView.animate(withDuration: 0.25) {
    self.panel.alpha = self.store.mostrandoPanel ? 1 : 0
    self.panel.transform = self.store.mostrandoPanel
      ? .identity
      : CGAffineTransform(translationX: 0, y: 40)
  }
}
