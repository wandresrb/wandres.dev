private func incrustar(_ hijo: StoreOf<Resumen>, en contenedor: UIView) {
  let vc = UIHostingController(rootView: ResumenView(store: hijo))
  vc.view.backgroundColor = .clear
  vc.sizingOptions = .intrinsicContentSize
  addChild(vc)
  contenedor.addSubview(vc.view)
  vc.view.frame = contenedor.bounds
  vc.didMove(toParent: self)
}
