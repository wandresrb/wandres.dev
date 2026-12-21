// En un modulo pequeno, esto compila y arranca en segundos porque
// el proceso solo carga FeaturePerfil y sus dependencias declaradas.
#Preview("Perfil con datos") {
    PerfilView(usuario: .ejemplo)
}
