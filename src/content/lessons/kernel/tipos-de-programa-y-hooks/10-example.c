SEC("lsm/file_open")
int BPF_PROG(protege_secretos, struct file *file)
{
	/* 0 autoriza; un negativo deniega con ese errno */
	if (mi_ruta_prohibida(file))
		return -EPERM;
	return 0;
}
