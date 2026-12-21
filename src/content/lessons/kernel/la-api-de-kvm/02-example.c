int kvm = open("/dev/kvm", O_RDWR | O_CLOEXEC);
if (ioctl(kvm, KVM_GET_API_VERSION, NULL) != 12)   /* la version estable es 12 */
	errx(1, "version de API de KVM inesperada");

int vmfd = ioctl(kvm, KVM_CREATE_VM, 0);           /* nace la maquina virtual */
