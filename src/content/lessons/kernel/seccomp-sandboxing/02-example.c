/* include/uapi/linux/seccomp.h: lo que ve el filtro en cada syscall */
struct seccomp_data {
	int   nr;                    /* numero de syscall */
	__u32 arch;                  /* AUDIT_ARCH_X86_64, AUDIT_ARCH_AARCH64... */
	__u64 instruction_pointer;   /* desde donde se invoco */
	__u64 args[6];               /* los seis argumentos */
};
