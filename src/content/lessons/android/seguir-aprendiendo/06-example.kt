// El codigo de la plataforma te habla. Estas tres marcas dicen tres cosas distintas.
@RequiresApi(Build.VERSION_CODES.TIRAMISU)   // fallara por debajo de este nivel
@WorkerThread                                // no la llames desde el hilo principal
@RestrictTo(RestrictTo.Scope.LIBRARY_GROUP)  // publica por accidente, no por contrato
fun operacionInterna(): Resultado
