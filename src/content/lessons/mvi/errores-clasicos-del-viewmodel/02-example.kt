// Fuga: cada una de estas referencias retiene la Activity entera
class MalViewModel(
    private val context: Context,          // era una Activity
    private val binding: PerfilBinding,    // apunta a la vista
    private val navController: NavController,
) : ViewModel()
