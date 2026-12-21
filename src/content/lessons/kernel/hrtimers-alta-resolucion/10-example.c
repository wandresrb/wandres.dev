static enum hrtimer_restart audio_tick(struct hrtimer *t)
{
	struct generador_audio *g = container_of(t, struct generador_audio, timer);

	rellenar_buffer(g->ring);        /* trabajo breve, sin dormir */

	/* avanza el vencimiento un periodo desde ahora, absorbiendo el retraso,
	   y devuelve RESTART para que el core lo re-encole sin deriva */
	hrtimer_forward_now(t, g->periodo);
	return HRTIMER_RESTART;
}
