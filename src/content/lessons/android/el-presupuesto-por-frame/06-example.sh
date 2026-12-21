# Distribucion de duraciones por fase de los ultimos fotogramas
adb shell dumpsys gfxinfo com.ejemplo.app framestats

# Restablecer los contadores antes de una prueba limpia
adb shell dumpsys gfxinfo com.ejemplo.app reset

# Activar la visualizacion de sobredibujado desde la terminal
adb shell setprop debug.hwui.overdraw show
