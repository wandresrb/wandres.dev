var filtro by remember { mutableStateOf("") }                   // muere al salir del arbol
var borrador by rememberSaveable { mutableStateOf("") }         // sobrevive a la rotacion
val estado by viewModel.estado.collectAsStateWithLifecycle()    // sobrevive a la pantalla
val id: String = savedStateHandle["pedidoId"]!!                 // sobrevive al proceso
val tema: Flow<Tema> = dataStore.data.map { it.tema }           // sobrevive a todo
