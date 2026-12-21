/* security/security.c: el gancho que se ejecuta en cada execve */
int security_bprm_check(struct linux_binprm *bprm)
{
	int ret;
	ret = call_int_hook(bprm_check_security, bprm);
	if (ret)
		return ret;
	return ima_bprm_check(bprm);
}
