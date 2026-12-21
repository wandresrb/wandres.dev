for (;;) {
	ioctl(vcpufd, KVM_RUN, NULL);
	switch (run->exit_reason) {
	case KVM_EXIT_HLT:                       /* el invitado ejecuto HLT: fin */
		return 0;
	case KVM_EXIT_IO:
		if (run->io.direction == KVM_EXIT_IO_OUT && run->io.port == 0x3f8) {
			char *p = (char *)run;           /* base de la region compartida */
			putchar(p[run->io.data_offset]); /* el byte que escribio el invitado */
		}
		break;
	case KVM_EXIT_FAIL_ENTRY:
	case KVM_EXIT_INTERNAL_ERROR:
		errx(1, "fallo de KVM: reason=0x%x", run->exit_reason);
	}
}
