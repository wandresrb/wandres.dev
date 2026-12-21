qemu-system-x86_64 -kernel bzImage -nographic \
    -s \      # abre un servidor gdb en el puerto 1234
    -S        # congela la CPU al arrancar, esperando a gdb
