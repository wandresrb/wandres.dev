gcc -shared *.o -Wl,--version-script=util.map -Wl,-soname,libutil.so.1 -o libutil.so.1.1.0
objdump -T libutil.so.1.1.0 | head       # simbolos con su etiqueta de version
