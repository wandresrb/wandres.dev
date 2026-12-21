# Recuperar el informe completo con las trazas de bloqueo del dispositivo.
adb bugreport informe.zip

# Provocar un ANR de manual para practicar la lectura antes de necesitarla.
adb shell am broadcast -a com.ejemplo.LENTO
