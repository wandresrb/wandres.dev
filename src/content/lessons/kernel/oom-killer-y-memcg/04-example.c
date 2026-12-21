/* mm/oom_kill.c */
long oom_badness(struct task_struct *p, unsigned long totalpages)
{
	long points;
	long adj;

	adj = (long)p->signal->oom_score_adj;
	if (adj == OOM_SCORE_ADJ_MIN) {      /* -1000: intocable */
		task_unlock(p);
		return LONG_MIN;
	}

	/* base: rss + swap + tablas de páginas, en páginas */
	points = get_mm_rss(p->mm) + get_mm_counter(p->mm, MM_SWAPENTS) +
		 mm_pgtables_bytes(p->mm) / PAGE_SIZE;
	task_unlock(p);

	/* oom_score_adj desplaza en milésimas del total */
	adj *= totalpages / 1000;
	points += adj;

	return points;
}
