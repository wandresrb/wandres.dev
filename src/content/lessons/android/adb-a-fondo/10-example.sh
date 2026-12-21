# ciclo de vida y arranque en frio, sin tocar el telefono
adb shell am force-stop com.ejemplo.app
adb shell am start -n com.ejemplo.app/.MainActivity
adb shell am start -a android.intent.action.VIEW -d "app://ruta/42"

# red: quitarla y devolverla
adb shell svc wifi disable
adb shell svc data disable

# bateria y ahorro de energia
adb shell dumpsys battery unplug
adb shell dumpsys battery set level 5
adb shell dumpsys battery reset

# doze y trabajo en segundo plano
adb shell dumpsys deviceidle force-idle
adb shell dumpsys deviceidle unforce

# presion de memoria y muerte del proceso
adb shell am send-trim-memory com.ejemplo.app RUNNING_CRITICAL
adb shell am kill com.ejemplo.app

# animaciones y entrada sintetica
adb shell settings put global window_animation_scale 0
adb shell input tap 540 1200
adb shell input text "hola"
adb shell monkey -p com.ejemplo.app -v 500

# evidencia
adb exec-out screencap -p > captura.png
adb shell screenrecord --time-limit 30 --size 720x1280 /sdcard/v.mp4
adb pull /sdcard/v.mp4 .
