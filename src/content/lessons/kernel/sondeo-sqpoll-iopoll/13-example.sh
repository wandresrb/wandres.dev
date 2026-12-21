# El bloque debe exponer sondeo para que IOPOLL funcione sobre él
cat /sys/block/nvme0n1/queue/io_poll        # 1 si el sondeo está activo
echo 1 > /sys/block/nvme0n1/queue/io_poll   # habilitarlo si estaba a 0
