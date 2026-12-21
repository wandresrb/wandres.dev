# Muestreo de metodos disparado desde la consola, sin abrir el entorno.
adb shell am profile start --sampling 1000 com.ejemplo.app \
  /data/local/tmp/perfil.trace
# ... reproducir el sintoma ...
adb shell am profile stop com.ejemplo.app
adb pull /data/local/tmp/perfil.trace .
