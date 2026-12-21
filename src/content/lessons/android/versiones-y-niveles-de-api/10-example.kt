import android.os.Build
import android.os.ext.SdkExtensions

fun photoPickerDisponible(): Boolean = when {
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU -> true
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ->
        SdkExtensions.getExtensionVersion(Build.VERSION_CODES.R) >= 2
    else -> false
}
