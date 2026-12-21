gcc -std=c23 -ffunction-sections -fdata-sections -c vector.c
ar rcs libutil.a vector.o
gcc main.c -L. -lutil -Wl,--gc-sections -Wl,--print-gc-sections -o prog
