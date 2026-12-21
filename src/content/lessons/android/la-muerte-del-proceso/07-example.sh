adb shell am kill com.ejemplo.app          # simula la muerte del sistema
adb shell am kill-all                      # mata todos los procesos en segundo plano
adb shell dumpsys activity processes | head # ver la importancia actual de cada proceso
