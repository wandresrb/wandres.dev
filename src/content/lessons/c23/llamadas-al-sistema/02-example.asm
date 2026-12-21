    mov  rax, 1          ; numero de write en x86-64
    mov  rdi, 1          ; fd = salida estandar
    lea  rsi, [rip+msg]  ; buffer
    mov  rdx, 13         ; longitud
    syscall              ; rcx y r11 quedan destruidos
    ; rax trae el resultado
