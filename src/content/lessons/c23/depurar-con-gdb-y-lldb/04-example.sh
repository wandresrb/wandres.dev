(gdb) break lista.c:42          # por fichero y linea
(gdb) break crear               # por funcion
(gdb) tbreak main               # temporal: se borra al dispararse
(gdb) break lista.c:42 if n > 100   # condicional
(gdb) watch dev->contador       # parar cuando el valor cambie
(gdb) rwatch cabecera           # parar cuando se lea
(gdb) info breakpoints
(gdb) delete 2
