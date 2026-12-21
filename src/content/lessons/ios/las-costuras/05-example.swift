// Frontera limpia: el anfitrion llega a los bordes y SwiftUI decide
anfitrion.view.topAnchor.constraint(equalTo: view.topAnchor)
anfitrion.view.bottomAnchor.constraint(equalTo: view.bottomAnchor)
anfitrion.safeAreaRegions = []          // el padre ya aplico el area segura
