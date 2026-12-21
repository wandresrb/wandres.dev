# Contadores globales por nodo: aciertos locales vs accesos remotos
numastat

# Por proceso: cuanta memoria de cada nodo usa
numastat -p $(pgrep mi_servidor)

# El desglose crudo de un nodo
cat /sys/devices/system/node/node0/numastat
