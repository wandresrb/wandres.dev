# techo de readahead del dispositivo (en KiB)
$ cat /sys/class/bdi/$(mountpoint -d /)/read_ahead_kb
128
# una base de datos con acceso aleatorio pide no adelantar
$ # en codigo: posix_fadvise(fd, 0, 0, POSIX_FADV_RANDOM);
