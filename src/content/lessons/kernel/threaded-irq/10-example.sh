# confinar la entrega de la línea 48 y su hilo a la CPU 2
echo 2 > /proc/irq/48/smp_affinity_list
taskset -cp 2 $(pgrep -f 'irq/48-mi-sensor')
