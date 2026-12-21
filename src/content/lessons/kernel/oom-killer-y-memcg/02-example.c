/* mm/oom_kill.c */
bool out_of_memory(struct oom_control *oc)
{
	if (oom_killer_disabled)
		return false;

	select_bad_process(oc);              /* rellena oc->chosen */
	if (!oc->chosen) {
		/* nadie a quien matar y sin memoria: pánico */
		if (!is_sysrq_oom(oc) && !is_memcg_oom(oc))
			panic("Out of memory and no killable processes\n");
		return false;
	}
	oom_kill_process(oc, "Out of memory");
	return true;
}
