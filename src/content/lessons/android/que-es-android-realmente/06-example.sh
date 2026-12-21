# Quien fabrico el dispositivo y que compilacion exacta lleva
adb shell getprop ro.product.manufacturer
adb shell getprop ro.build.fingerprint

# Politicas de energia en vigor ahora mismo, la fuente de la mitad de los misterios
adb shell dumpsys deviceidle | head -30
