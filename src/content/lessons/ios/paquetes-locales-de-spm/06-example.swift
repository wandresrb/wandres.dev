// Sources/FeaturePerfil/PerfilView.swift
import SwiftUI
import Dominio

public struct PerfilView: View {
    @State private var modelo: PerfilModelo

    // Sin este init publico, el target de la app no puede construir la vista:
    // los miembros sintetizados son internal al modulo.
    public init(usuario: Usuario) {
        _modelo = State(initialValue: PerfilModelo(usuario: usuario))
    }

    public var body: some View {
        List { Text(modelo.nombre) }
    }
}
