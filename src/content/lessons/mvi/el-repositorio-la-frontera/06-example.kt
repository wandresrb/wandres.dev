@Module
@InstallIn(SingletonComponent::class)
internal abstract class DataModule {
    @Binds
    abstract fun catalogo(impl: CatalogoRepositoryImpl): CatalogoRepository
}
