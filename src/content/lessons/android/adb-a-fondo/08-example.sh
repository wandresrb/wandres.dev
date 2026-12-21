adb logcat -v threadtime                       # formato recomendado: pid, tid, hora
adb logcat MiTag:D OtraTag:W "*:S"             # solo dos etiquetas, silencio el resto
adb logcat --pid=$(adb shell pidof -s com.ejemplo.app)   # solo mi proceso
adb logcat -e "timeout|retry"                  # filtrar por expresion regular
adb logcat -b crash -d                         # volcar el buffer de fallos y salir
adb logcat -b main,system,events -t 200        # ultimas 200 lineas de tres buffers
adb logcat -c                                  # limpiar antes de reproducir un fallo
adb logcat -G 16M                              # ampliar el buffer circular
