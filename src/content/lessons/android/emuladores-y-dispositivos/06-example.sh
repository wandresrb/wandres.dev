adb devices -l                       # el sufijo -l muestra modelo y producto
adb kill-server && adb start-server  # cuando el listado se queda pegado

# Depuracion inalambrica moderna, sin cable en ningun momento
adb pair 192.168.1.42:37105          # pide el codigo de seis digitos del telefono
adb connect 192.168.1.42:39221

# Metodo antiguo, requiere un cable para el primer paso
adb tcpip 5555
adb connect 192.168.1.42:5555
adb usb                              # volver al modo cable
