procesar:
    push rbx            ; voy a usar rbx: es mio prestado, lo devuelvo intacto
    push r12
    sub  rsp, 8         ; relleno para conservar la alineacion de 16
    ...
    add  rsp, 8
    pop  r12
    pop  rbx            ; el llamador no percibe que existieron
    ret
