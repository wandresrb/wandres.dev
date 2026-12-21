// La delegación esconde tres pasos: buscar el owner, buscar la clave, crear si falta.
class PerfilActivity : AppCompatActivity() {
    private val viewModel: PerfilViewModel by viewModels()
}

// Equivalente explícito, sin azúcar sintáctico:
val viewModel = ViewModelProvider(this)[PerfilViewModel::class.java]
