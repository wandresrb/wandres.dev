cd /sys/kernel/tracing
cat buffer_size_kb            # tamaño del buffer por CPU, en KiB
echo 4096 > buffer_size_kb    # agrandarlo si se pierden eventos

cat trace_clock              # [local] global counter tsc mono ...
echo global > trace_clock    # reloj comun a todas las CPU para ordenar

echo 2 > tracing_cpumask     # mascara de bits: solo trazar la CPU 1
