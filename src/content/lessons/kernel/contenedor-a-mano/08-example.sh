# crear un grupo y limitar memoria, CPU y numero de procesos
mkdir /sys/fs/cgroup/miapp
echo '128M'          > /sys/fs/cgroup/miapp/memory.max   # tope de RAM
echo '50000 100000'  > /sys/fs/cgroup/miapp/cpu.max      # 50 ms de cada 100: medio nucleo
echo '64'            > /sys/fs/cgroup/miapp/pids.max      # anti fork bomb
