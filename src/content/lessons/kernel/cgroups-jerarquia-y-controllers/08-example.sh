# ESTO FALLA con -EBUSY: clienteA tiene procesos Y quiere delegar a hijos
echo 1234 > /sys/fs/cgroup/clienteA/cgroup.procs
echo "+cpu" > /sys/fs/cgroup/clienteA/cgroup.subtree_control   # -EBUSY

# la forma correcta: los procesos van en una hoja, el reparto en el padre
mkdir /sys/fs/cgroup/clienteA/servicio
echo 1234 > /sys/fs/cgroup/clienteA/servicio/cgroup.procs      # hoja: OK
echo "+cpu" > /sys/fs/cgroup/clienteA/cgroup.subtree_control   # padre: OK
