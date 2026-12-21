suma:
	pushq	%rbp             # prologo: guarda el marco anterior
	movq	%rsp, %rbp       # prologo: rbp pasa a marcar este marco
	movl	%edi, -20(%rbp)  # guarda el argumento a en la pila
	movl	%esi, -24(%rbp)  # guarda el argumento b en la pila
	movl	-20(%rbp), %edx
	movl	-24(%rbp), %eax
	addl	%edx, %eax       # el trabajo real: una suma
	movl	%eax, -4(%rbp)   # guarda r
	movl	-4(%rbp), %eax   # r pasa a eax: el valor de retorno
	popq	%rbp             # epilogo: restaura el marco anterior
	ret                      # epilogo: vuelve al llamante
