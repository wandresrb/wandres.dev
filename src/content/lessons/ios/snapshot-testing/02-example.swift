import SnapshotTesting
import Testing
import SwiftUI

@MainActor
@Test func fichaDeTareaEnEstadoNormal() {
    let vista = FichaTarea(tarea: .ejemploCorto)
        .frame(width: 390)

    assertSnapshot(of: vista, as: .image(layout: .sizeThatFits))
}
