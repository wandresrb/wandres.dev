# cgroup v2: acotar y aislar la presión de un servicio
echo 512M > /sys/fs/cgroup/carga.slice/memory.max      # tope duro
echo 400M > /sys/fs/cgroup/carga.slice/memory.high     # estrangula antes
echo 1    > /sys/fs/cgroup/carga.slice/memory.oom.group # matar el grupo entero
cat /sys/fs/cgroup/carga.slice/memory.events           # oom, oom_kill, max...
