struct kvm_sregs sregs;
ioctl(vcpufd, KVM_GET_SREGS, &sregs);
sregs.cs.base = 0; sregs.cs.selector = 0;   /* CS en 0: rip es fisico directo */
ioctl(vcpufd, KVM_SET_SREGS, &sregs);

struct kvm_regs regs = {
	.rip    = 0x1000,   /* donde cargamos el codigo */
	.rax    = 2,
	.rbx    = 2,
	.rflags = 0x2,      /* bit 1 siempre a 1 en x86 */
};
ioctl(vcpufd, KVM_SET_REGS, &regs);
