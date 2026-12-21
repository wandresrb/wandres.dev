$ gdb ./crash
(gdb) run
Program received signal SIGSEGV, Segmentation fault.
0x... in main () at crash.c:23

(gdb) bt
#0  main () at crash.c:23

(gdb) print raiz->sig
$1 = (struct nodo *) 0x5555555592a0

(gdb) x/16xb raiz->sig
0x5555555592a0: 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00   <- ya no hay texto
