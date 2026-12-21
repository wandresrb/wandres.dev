/* include/linux/cred.h (extracto) */
struct cred {
	kuid_t		uid, euid, suid, fsuid;   /* identidades de usuario */
	kgid_t		gid, egid, sgid, fsgid;
	kernel_cap_t	cap_inheritable;  /* se pueden heredar por execve */
	kernel_cap_t	cap_permitted;    /* techo: lo que PUEDE activar */
	kernel_cap_t	cap_effective;    /* lo que el kernel COMPRUEBA ahora */
	kernel_cap_t	cap_bset;         /* bounding: techo absoluto, solo baja */
	kernel_cap_t	cap_ambient;      /* heredables sin fichero (desde 4.3) */
	struct user_namespace *user_ns;   /* el ns donde estas capabilities valen */
	/* ... */
};
