// commonMain
fun moduloDatos(raices: Raices) = module {
    single { crearCliente(raices.motor) }
    single { crearBaseDeDatos(raices.driver) }
    single { RepositorioSuscripcion(get(), get()) }
    factory { CalcularEstadoSuscripcion(get()) }
}

// androidMain: el arranque aporta lo que solo existe aqui
class App : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin { modules(moduloDatos(Raices(OkHttp.create { }, driverAndroid(this@App)))) }
    }
}
