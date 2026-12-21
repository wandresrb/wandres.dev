echo "+io +pids" > /sys/fs/cgroup/cgroup.subtree_control

# averiguar major:minor del disco
lsblk -o NAME,MAJ:MIN            # p.ej. nvme0n1  259:0

# techo: 100 MB/s de lectura y 2000 IOPS de escritura en ese dispositivo
echo "259:0 rbps=104857600 wiops=2000" > /sys/fs/cgroup/clienteA/io.max

# reparto proporcional de E/S (1..10000)
echo "default 200" > /sys/fs/cgroup/clienteA/io.weight

# techo de procesos: la defensa barata contra un fork bomb
echo 512 > /sys/fs/cgroup/clienteA/pids.max
cat /sys/fs/cgroup/clienteA/pids.current
