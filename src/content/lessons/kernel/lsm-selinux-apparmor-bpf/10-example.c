SEC("lsm/file_open")
int BPF_PROG(bloquea_shadow, struct file *file)
{
	/* denegar cualquier apertura de un fichero marcado como secreto */
	if (es_secreto(file))
		return -EPERM;   /* un valor no nulo veta la operacion */
	return 0;
}
