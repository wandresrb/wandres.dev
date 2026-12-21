class AMapaProcessorProvider : SymbolProcessorProvider {
    override fun create(environment: SymbolProcessorEnvironment): SymbolProcessor =
        AMapaProcessor(
            codeGenerator = environment.codeGenerator,
            logger = environment.logger,
            paquetePorDefecto = environment.options["aMapa.paquete"] ?: "generado",
        )
}

class AMapaProcessor(
    private val codeGenerator: CodeGenerator,
    private val logger: KSPLogger,
    private val paquetePorDefecto: String,
) : SymbolProcessor {
    override fun process(resolver: Resolver): List<KSAnnotated> { /* ... */ return emptyList() }
}
