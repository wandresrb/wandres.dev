# Kyber: objetivos de latencia, en nanosegundos
$ echo kyber > /sys/block/nvme0n1/queue/scheduler
$ cat /sys/block/nvme0n1/queue/iosched/read_lat_nsec
2000000      # 2 ms de objetivo para lecturas
$ cat /sys/block/nvme0n1/queue/iosched/write_lat_nsec
10000000     # 10 ms para escrituras

# BFQ: peso proporcional por cgroup v2
$ echo bfq > /sys/block/sda/queue/scheduler
$ echo "8:0 300" > /sys/fs/cgroup/interactivo/io.bfq.weight
