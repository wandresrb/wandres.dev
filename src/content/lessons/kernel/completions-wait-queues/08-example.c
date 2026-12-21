static int arrancar_worker(void)
{
	DECLARE_COMPLETION_ONSTACK(arrancado);

	struct task_struct *t = kthread_run(worker_fn, &arrancado, "mi_worker");
	if (IS_ERR(t))
		return PTR_ERR(t);

	/* no sigo hasta que el hilo confirme que ya está listo */
	wait_for_completion(&arrancado);
	return 0;
}
