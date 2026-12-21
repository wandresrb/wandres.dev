// El ciclo tipico: el modelo Kotlin sostiene la vista y la vista sostiene el modelo.
class Presentador {
    var vista: UIViewController? = null          // fuerte: sostiene al lado Apple
    fun refrescar() { vista?.setNeedsLayout() }
}

// Version que no fuga: el observador no retiene a quien observa.
class PresentadorCorrecto {
    private var vistaDebil: WeakReference<UIViewController>? = null
    fun enlazar(vc: UIViewController) { vistaDebil = WeakReference(vc) }
    fun refrescar() { vistaDebil?.get()?.setNeedsLayout() }
}
