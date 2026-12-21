/* accel/kvm/kvm-all.c: el corazon de cada hilo de vcpu de QEMU */
do {
	run_ret = kvm_vcpu_ioctl(cpu, KVM_RUN, 0);
	switch (run->exit_reason) {
	case KVM_EXIT_IO:
		kvm_handle_io(run->io.port, ...);        /* emula el puerto */
		break;
	case KVM_EXIT_MMIO:
		address_space_rw(&address_space_memory,  /* emula el registro MMIO */
				 run->mmio.phys_addr, ...);
		break;
	/* ... HLT, SHUTDOWN, INTERNAL_ERROR ... */
	}
} while (ret == 0);
