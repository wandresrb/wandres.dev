val redModule = module {
    single { OkHttpClient.Builder().build() }
    single<PerfilApi> {
        Retrofit.Builder()
            .baseUrl("https://api.example.com")
            .client(get())
            .build()
            .create(PerfilApi::class.java)
    }
}

val datosModule = module {
    single<RepositorioPerfil> { RepositorioHttp(api = get()) }
    factory { MapeadorPerfil() }
}

class Aplicacion : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin {
            androidContext(this@Aplicacion)
            modules(redModule, datosModule, presentacionModule)
        }
    }
}
