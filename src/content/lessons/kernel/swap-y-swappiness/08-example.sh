cat /proc/pressure/memory
# full avg10=41.7 ...   <- 42% del tiempo NADIE progresó: thrashing severo

# límites de swap por cgroup v2: acotar la presión por servicio
cat /sys/fs/cgroup/carga.slice/memory.swap.max     # tope duro de swap
cat /sys/fs/cgroup/carga.slice/memory.swap.high    # estrangula antes del tope
cat /sys/fs/cgroup/carga.slice/memory.swap.events  # max, high, fail
