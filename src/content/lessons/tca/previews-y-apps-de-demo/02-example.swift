import ComposableArchitecture
import PerfilFeature
import SwiftUI

#Preview("Perfil cargado") {
  NavigationStack {
    PerfilView(
      store: Store(initialState: Perfil.State(usuario: .muestra)) {
        Perfil()
      } withDependencies: {
        $0.apiClient.perfil = { _ in .muestra }
        $0.continuousClock = ImmediateClock()
      }
    )
  }
}
