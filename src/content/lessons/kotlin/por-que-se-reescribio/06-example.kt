// Esqueleto conceptual: el plugin declara donde se engancha,
// no manipula estructuras internas por su cuenta.
class MiRegistrar : CompilerPluginRegistrar() {
    override fun ExtensionStorage.registerExtensions(conf: CompilerConfiguration) {
        FirExtensionRegistrarAdapter.registerExtension(MisExtensionesFir())
        IrGenerationExtension.registerExtension(MiTransformacionIr())
    }
}
