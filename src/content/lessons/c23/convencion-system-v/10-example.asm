    mov   edi, OFFSET fmt   ; primer argumento fijo
    movsd xmm0, [valor]     ; un argumento variadico de tipo double
    mov   eax, 1            ; al = 1: se ha usado un registro xmm
    call  printf
