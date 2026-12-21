/* Esperar a que 'condicion_lista' se cumpla, sin perder el despertar */
for (;;) {
	set_current_state(TASK_INTERRUPTIBLE);  /* store + barrera de memoria */
	if (condicion_lista)
		break;
	if (signal_pending(current)) {
		ret = -ERESTARTSYS;
		break;
	}
	schedule();                              /* cede la CPU: aqui se duerme */
}
__set_current_state(TASK_RUNNING);           /* despiertos y ejecutables */
