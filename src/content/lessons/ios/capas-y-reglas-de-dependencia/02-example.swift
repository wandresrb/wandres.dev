// Mal: FeaturePerfil sabe de la existencia de FeatureAjustes
import FeatureAjustes
NavigationLink { AjustesView() } label: { Text("Ajustes") }

// Bien: FeaturePerfil emite una intencion, el compositor la resuelve
public enum DestinoPerfil: Hashable { case ajustes, cerrarSesion }

public struct PerfilView: View {
    let alDestino: (DestinoPerfil) -> Void
    public var body: some View {
        Button("Ajustes") { alDestino(.ajustes) }
    }
}
