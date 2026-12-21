/* kernel/time/tick-sched.c, conceptual: al entrar en idle */
void tick_nohz_idle_enter(void)
{
	/* si no hay trabajo, no reprograma el tick periodico:
	   la CPU dormira hasta el proximo timer o interrupcion */
}
