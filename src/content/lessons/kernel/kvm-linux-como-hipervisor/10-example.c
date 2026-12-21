/* arch/x86/kvm/vmx/vmx.c: tabla indexada por la razón del VM exit */
static int (*const kvm_vmx_exit_handlers[])(struct kvm_vcpu *) = {
	[EXIT_REASON_EXCEPTION_NMI]      = handle_exception_nmi,
	[EXIT_REASON_EXTERNAL_INTERRUPT] = handle_external_interrupt,
	[EXIT_REASON_IO_INSTRUCTION]     = handle_io,          /* puede ir a userspace */
	[EXIT_REASON_EPT_VIOLATION]      = handle_ept_violation, /* resuelto en el kernel */
	[EXIT_REASON_HLT]                = handle_halt,
	/* ... decenas de razones más ... */
};
