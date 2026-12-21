gcc -std=c23 -ffunction-sections -fdata-sections -c mod.c
gcc -Wl,--gc-sections -Wl,--print-gc-sections mod.o -o prog
ld --start-group -la -lb --end-group ...    # dependencias mutuas
gcc ... -Wl,--as-needed -lfoo               # descarta lo que no se use
