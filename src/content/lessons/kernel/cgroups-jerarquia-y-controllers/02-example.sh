# la raiz de la jerarquia unica de cgroup v2
mount | grep cgroup2
#  cgroup2 on /sys/fs/cgroup type cgroup2 (rw,nosuid,nodev,noexec,relatime)

# crear un cgroup es crear un directorio: el kernel puebla sus archivos solo
mkdir /sys/fs/cgroup/clienteA
ls /sys/fs/cgroup/clienteA
#  cgroup.procs  cgroup.controllers  cgroup.subtree_control  cpu.max  memory.max ...

# meter un proceso es escribir su PID en cgroup.procs
echo $$ > /sys/fs/cgroup/clienteA/cgroup.procs   # esta shell y su descendencia
