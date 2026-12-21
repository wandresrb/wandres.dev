@Module
@InstallIn(SingletonComponent::class)
object RedModule {

    @Provides
    @Singleton
    fun proveerCliente(): OkHttpClient = OkHttpClient.Builder().build()

    @Provides
    @Singleton
    fun proveerApi(cliente: OkHttpClient): PerfilApi =
        Retrofit.Builder()
            .baseUrl("https://api.example.com")
            .client(cliente)
            .build()
            .create(PerfilApi::class.java)
}

@Module
@InstallIn(SingletonComponent::class)
abstract class RepositorioModule {

    // Binds no construye nada: solo declara que esta clase cumple el contrato
    @Binds
    abstract fun vincularRepositorio(impl: RepositorioHttp): RepositorioPerfil
}

class RepositorioHttp @Inject constructor(
    private val api: PerfilApi,
) : RepositorioPerfil {
    override suspend fun obtener(): Perfil = api.perfil().aDominio()
}
