mi_funcion:
    push rbp            ; rsp pasa de 16k+8 a 16k: ya alineado
    mov  rbp, rsp
    sub  rsp, 32        ; multiplo de 16: la alineacion se conserva
    call otra           ; correcto: rsp es multiplo de 16 aqui
