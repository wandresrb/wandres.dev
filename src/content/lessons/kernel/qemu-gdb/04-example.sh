gdb vmlinux
(gdb) target remote :1234       # conecta con QEMU
(gdb) break start_kernel        # breakpoint en el arranque del kernel
(gdb) continue                  # QEMU ejecuta hasta el breakpoint
(gdb) next                      # paso a paso
(gdb) print jiffies             # inspeccionar variables globales del kernel
(gdb) backtrace                 # la pila de llamadas del kernel
