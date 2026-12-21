struct sock_fprog prog = {
	.len    = sizeof(filtro) / sizeof(filtro[0]),
	.filter = filtro,
};

prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0);
syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, 0, &prog);
/* a partir de aqui, cualquier syscall fuera de la lista falla */
