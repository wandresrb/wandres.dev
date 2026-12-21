@RunWith(AndroidJUnit4::class)
class NotaDaoTest {
    private val db = Room
        .inMemoryDatabaseBuilder(ApplicationProvider.getApplicationContext(), AppDatabase::class.java)
        .setQueryExecutor(MoreExecutors.directExecutor())
        .setTransactionExecutor(MoreExecutors.directExecutor())
        .build()
    private val dao = db.notaDao()

    @After fun cerrar() = db.close()

    @Test fun elFlujoEmiteDeNuevoTrasCadaEscritura() = runTest {
        dao.observarTodas().test {
            assertThat(awaitItem()).isEmpty()
            dao.insertar(Nota(id = 1, titulo = "Primera"))
            assertThat(awaitItem()).hasSize(1)
            cancelAndIgnoreRemainingEvents()
        }
    }
}
