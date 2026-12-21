static void audio_teardown(struct generador_audio *g)
{
	hrtimer_cancel(&g->timer);   /* espera al callback; seguro para liberar */
}
