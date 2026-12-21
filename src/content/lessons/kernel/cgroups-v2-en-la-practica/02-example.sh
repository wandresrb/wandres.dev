mkdir /sys/fs/cgroup/clienteA
echo "+cpu" > /sys/fs/cgroup/cgroup.subtree_control

# TECHO: 200000 us de computo por cada 100000 us de periodo = 2 CPUs enteras
echo "200000 100000" > /sys/fs/cgroup/clienteA/cpu.max

# sin techo (por defecto): la palabra 'max' como cuota
echo "max 100000" > /sys/fs/cgroup/clienteA/cpu.max

# PESO: reparto proporcional cuando hay pugna (1..10000, defecto 100)
echo 200 > /sys/fs/cgroup/clienteA/cpu.weight   # el doble de cuota que un peso 100
