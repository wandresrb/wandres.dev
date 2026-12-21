static struct security_hook_list mis_ganchos[] __ro_after_init = {
	LSM_HOOK_INIT(bprm_check_security, mi_bprm_check),
	LSM_HOOK_INIT(file_open,           mi_file_open),
	LSM_HOOK_INIT(socket_connect,      mi_socket_connect),
};

static const struct lsm_id mi_lsmid = {   /* identidad del modulo (6.4+) */
	.name = "milsm",
	.id   = LSM_ID_MILSM,
};

static int __init mi_lsm_init(void)
{
	security_add_hooks(mis_ganchos, ARRAY_SIZE(mis_ganchos), &mi_lsmid);
	pr_info("milsm: politica activa\n");
	return 0;
}

DEFINE_LSM(milsm) = {
	.name = "milsm",
	.init = mi_lsm_init,
};
