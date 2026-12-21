(gdb) bt                        # pila completa
(gdb) bt full                   # con las locales de cada marco
(gdb) frame 2                   # situarse en el marco 2
(gdb) info locals               # variables locales de ese marco
(gdb) info args                 # argumentos de la funcion
(gdb) print *p                  # desreferenciar e imprimir la estructura
(gdb) ptype p                   # que tipo tiene realmente

# y cuando el valor no cuadra, memoria cruda: contador, formato y unidad
(gdb) x/16xb p                  # 16 bytes en hexadecimal
(gdb) x/8xg $sp                 # 8 palabras de 8 bytes desde el puntero de pila
(gdb) x/s p->nombre             # interpretar como cadena
(gdb) x/4i $pc                  # 4 instrucciones desde el contador de programa
(gdb) info registers rax rsp rbp
