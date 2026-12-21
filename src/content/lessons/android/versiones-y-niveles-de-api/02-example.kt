import android.os.Build
import androidx.annotation.RequiresApi

// Comprobacion clasica: la rama moderna y la de respaldo.
fun tieneApiModerna(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.BAKLAVA

@RequiresApi(Build.VERSION_CODES.BAKLAVA)
fun usarApiDeAndroid16() {
    // El compilador y lint ya saben que este cuerpo solo corre en 36 o superior.
}

fun rutaSegura() {
    if (tieneApiModerna()) usarApiDeAndroid16() else respaldo()
}
