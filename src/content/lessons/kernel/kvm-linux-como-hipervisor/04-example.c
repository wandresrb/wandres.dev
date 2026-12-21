/* arch/x86/include/asm/kvm_host.h: la interfaz que cada fabricante rellena */
struct kvm_x86_ops {
	const char *name;
	int  (*vcpu_create)(struct kvm_vcpu *vcpu);
	void (*vcpu_free)(struct kvm_vcpu *vcpu);
	int  (*vcpu_run)(struct kvm_vcpu *vcpu);   /* vmx_vcpu_run o svm_vcpu_run */
	int  (*handle_exit)(struct kvm_vcpu *vcpu, fastpath_t fp);
	void (*run)(struct kvm_vcpu *vcpu);
	/* decenas de operaciones mas: set_cr0, get_msr, run_flush_tlb ... */
};
