class DespachadorPrincipalRule(
    private val despachador: TestDispatcher = UnconfinedTestDispatcher(),
) : TestWatcher() {
    override fun starting(description: Description) = Dispatchers.setMain(despachador)
    override fun finished(description: Description) = Dispatchers.resetMain()
}
