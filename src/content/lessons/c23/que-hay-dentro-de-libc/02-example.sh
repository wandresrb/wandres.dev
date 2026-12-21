readelf -h ./prog | grep Entry     # direccion de _start, no de main
nm -C ./prog | grep -E '_start|main'
