# prioridad de E/S por proceso (la respeta BFQ)
$ ionice -c 2 -n 0 dd if=/dev/sda of=/dev/null   # best-effort, prioridad alta

# reparto proporcional por cgroup v2: pesos relativos de disco
$ echo "259:0 500" > /sys/fs/cgroup/basedatos/io.bfq.weight
$ echo "259:0 100" > /sys/fs/cgroup/backups/io.bfq.weight
