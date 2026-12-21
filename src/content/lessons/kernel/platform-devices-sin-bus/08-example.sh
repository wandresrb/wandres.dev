ls /sys/bus/platform/devices/     # cada periferico no enumerable, un directorio
ls /sys/bus/platform/drivers/     # los platform_driver registrados
# el enlace device -> driver aparece solo cuando hubo emparejamiento:
readlink /sys/bus/platform/devices/50000000.serial/driver
