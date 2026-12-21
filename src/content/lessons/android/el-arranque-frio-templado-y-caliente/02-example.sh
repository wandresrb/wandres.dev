# Arranque en frio medido y repetible
adb shell am force-stop com.ejemplo.app
adb shell am start-activity -W -S com.ejemplo.app/.MainActivity

# Observar el instante en que el sistema considera mostrada la ventana
adb shell logcat -d | grep -E "Displayed|Fully drawn"
