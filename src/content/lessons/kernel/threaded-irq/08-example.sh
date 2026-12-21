# los hilos de IRQ son tareas reales; míralos y priorízalos
ps -eo pid,cls,rtprio,comm | grep 'irq/'
# subir la prioridad RT del hilo de una línea concreta
chrt -f -p 50 $(pgrep -f 'irq/48-mi-sensor')
