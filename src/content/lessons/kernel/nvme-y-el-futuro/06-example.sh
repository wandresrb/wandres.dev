# una cola hardware por CPU, calcada de los pares SQ/CQ de la NVMe
$ ls /sys/block/nvme0n1/mq/
0  1  2  3  4  5  6  7

# y por eso el planificador por defecto es none
$ cat /sys/block/nvme0n1/queue/scheduler
[none] mq-deadline kyber bfq
