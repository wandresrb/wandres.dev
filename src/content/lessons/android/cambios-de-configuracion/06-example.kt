@Composable
fun Formulario(vm: FormularioViewModel = viewModel()) {
    var borrador by remember { mutableStateOf("") }          // muere en la rotacion
    var titulo by rememberSaveable { mutableStateOf("") }    // sobrevive a la rotacion
    val estado by vm.estado.collectAsStateWithLifecycle()    // retenido en el ViewModel
    // ...
}
