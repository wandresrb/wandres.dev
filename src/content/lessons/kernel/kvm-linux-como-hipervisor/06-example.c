static int vcpu_run(struct kvm_vcpu *vcpu)
{
	int r;

	for (;;) {
		if (kvm_vcpu_running(vcpu))
			r = vcpu_enter_guest(vcpu);   /* VM entry + guest + VM exit */
		else
			r = vcpu_block(vcpu);         /* el vcpu esta detenido */

		if (r <= 0)
			break;                        /* hay que salir al espacio de usuario */

		/* si podemos, atendemos aqui y seguimos sin volver a QEMU */
		if (signal_pending(current)) {
			vcpu->run->exit_reason = KVM_EXIT_INTR;
			r = -EINTR;
			break;
		}
		cond_resched();                       /* somos un hilo: cedemos la CPU */
	}
	return r;
}
