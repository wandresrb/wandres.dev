# el coste real, en llamadas al sistema por unidad de trabajo
strace -c -f ./servidor_epoll     # una read/write por operacion domina el perfil
strace -c -f ./servidor_iouring   # io_uring_enter domina, con muchas menos syscalls

# techo de almacenamiento: sondeo + O_DIRECT sobre NVMe (millones de IOPS por nucleo)
fio --name=nvme --ioengine=io_uring --hipri=1 --direct=1 \
    --rw=randread --bs=4k --iodepth=128 --numjobs=1
