class Pantalla : Fragment(R.layout.pantalla) {

    // Mal: el enlace sobrevive a la vista y retiene la jerarquia entera.
    private var enlaceMal: PantallaBinding? = null

    // Bien: el delegado lo anula al destruirse la vista, sin recordarlo nadie.
    private val enlace by enlaceDeVista(PantallaBinding::bind)

    override fun onViewCreated(v: View, estado: Bundle?) {
        // Atado al ciclo de vida: se cancela solo, no puede quedar huerfano.
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                modelo.estado.collect { enlace.titulo.text = it.titulo }
            }
        }
    }
}
