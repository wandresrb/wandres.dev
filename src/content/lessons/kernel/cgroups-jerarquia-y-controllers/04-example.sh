# que controladores tengo DISPONIBLES (los que mi padre me delego)
cat /sys/fs/cgroup/cgroup.controllers
#  cpuset cpu io memory hugetlb pids rdma misc

# habilitar cpu y memory para MIS HIJOS (con el signo +)
echo "+cpu +memory" > /sys/fs/cgroup/cgroup.subtree_control

# ahora los hijos ya ven cpu.max, memory.max, etc.; se quita con -cpu
cat /sys/fs/cgroup/clienteA/cgroup.controllers
#  cpu memory
