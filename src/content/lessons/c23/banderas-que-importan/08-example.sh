# -g3 conserva ademas las macros, para poder expandirlas en gdb
gcc -std=c23 -Og -g3 -fno-omit-frame-pointer prog.c -o prog

# publicar con simbolos, pero en un fichero aparte
gcc -std=c23 -O2 -g prog.c -o prog
objcopy --only-keep-debug prog prog.debug
objcopy --strip-debug --add-gnu-debuglink=prog.debug prog
