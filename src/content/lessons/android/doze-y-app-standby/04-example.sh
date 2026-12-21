# Doze: simular bateria y avanzar por las fases hasta la ventana de mantenimiento
adb shell dumpsys battery unplug
adb shell dumpsys deviceidle force-idle
adb shell dumpsys deviceidle step
adb shell dumpsys battery reset

# App Standby: fijar y consultar el cubo de una aplicacion
adb shell am set-standby-bucket com.ejemplo.app rare
adb shell am get-standby-bucket com.ejemplo.app
