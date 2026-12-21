    .section .text
    .global _start
    .type   _start, @function
_start:
    xor    %ebp, %ebp                  /* corta la cadena de marcos de pila */
    mov    (%rsp), %rdi                /* argc */
    lea    8(%rsp), %rsi               /* argv */
    lea    16(%rsp,%rdi,8), %rdx       /* envp = argv + argc + 1 */
    and    $-16, %rsp                  /* realinea a 16 antes del call */
    call   arranque                    /* funcion escrita en C */
    mov    %eax, %edi                  /* codigo de salida */
    mov    $231, %eax                  /* exit_group */
    syscall
    hlt                                /* inalcanzable: red de seguridad */
    .size  _start, . - _start
