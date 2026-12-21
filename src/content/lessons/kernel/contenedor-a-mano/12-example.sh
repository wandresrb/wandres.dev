# habilitar los controladores para los hijos ANTES de crearlos
echo '+memory +cpu +pids' > /sys/fs/cgroup/cgroup.subtree_control
cat /sys/fs/cgroup/miapp/cgroup.controllers   # ahora aparecen disponibles
