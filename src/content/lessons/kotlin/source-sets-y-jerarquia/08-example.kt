// iosMain: compila, porque Foundation existe en todos los objetivos de iOS
import platform.Foundation.NSUUID

internal fun nuevoIdentificador(): String = NSUUID().UUIDString()
