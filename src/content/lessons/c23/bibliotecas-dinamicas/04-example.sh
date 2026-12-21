gcc main.c -L. -lutil -Wl,-rpath,'$ORIGIN/../lib' -o prog
readelf -d prog | head            # NEEDED, RUNPATH y soname
ldd prog                          # que resuelve cada dependencia hoy
