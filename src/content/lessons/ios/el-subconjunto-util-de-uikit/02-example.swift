// El nucleo cabe en poco codigo: contencion, anclas y primer respondedor
addChild(hijo)
view.addSubview(hijo.view)
hijo.view.translatesAutoresizingMaskIntoConstraints = false
NSLayoutConstraint.activate([
    hijo.view.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
    hijo.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
    hijo.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),
    hijo.view.bottomAnchor.constraint(equalTo: view.bottomAnchor)
])
hijo.didMove(toParent: self)
campoBusqueda.becomeFirstResponder()
