/* arch/x86/entry/entry_64.S (condensado) */
SYM_FUNC_START(__switch_to_asm)
	/* 1. Guardar los registros callee-saved en la pila de prev */
	pushq	%rbp
	pushq	%rbx
	pushq	%r12
	pushq	%r13
	pushq	%r14
	pushq	%r15

	/* 2. El cambio: intercambiar el puntero de pila */
	movq	%rsp, TASK_threadsp(%rdi)   /* prev->thread.sp = rsp */
	movq	TASK_threadsp(%rsi), %rsp   /* rsp = next->thread.sp */

	/* 3. Restaurar los callee-saved desde la pila de next */
	popq	%r15
	popq	%r14
	popq	%r13
	popq	%r12
	popq	%rbx
	popq	%rbp

	jmp	__switch_to                 /* el resto en C */
SYM_FUNC_END(__switch_to_asm)
