# los mandos de mq-deadline viven en queue/iosched
$ cat /sys/block/sda/queue/iosched/read_expire
500        # ms: una lectura no debe esperar mas de medio segundo
$ cat /sys/block/sda/queue/iosched/write_expire
5000       # ms: las escrituras toleran mas retraso, son asincronas
$ cat /sys/block/sda/queue/iosched/writes_starved
2          # cuantos lotes de lectura antes de forzar uno de escritura
$ cat /sys/block/sda/queue/iosched/fifo_batch
16         # peticiones despachadas en orden de sector antes de revisar plazos
