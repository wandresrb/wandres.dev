static enum hrtimer_restart audio_tick(struct hrtimer *t);

static void audio_init(struct generador_audio *g)
{
	g->periodo = ms_to_ktime(5);
	hrtimer_setup(&g->timer, audio_tick,
		      CLOCK_MONOTONIC, HRTIMER_MODE_REL);
}
