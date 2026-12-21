sumar:
    push rbp            ; guarda el marco del llamador
    mov  rbp, rsp       ; rbp pasa a ser la base de MI marco
    sub  rsp, 16        ; reserva sitio para las locales
    ...                 ; cuerpo: total vive en [rbp-4]
    mov  eax, [rbp-4]   ; el retorno viaja en eax
    leave               ; epilogo: mov rsp,rbp + pop rbp
    ret                 ; salta a la direccion que apilo call
