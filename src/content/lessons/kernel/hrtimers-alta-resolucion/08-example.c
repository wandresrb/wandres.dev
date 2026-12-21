/* arranca: primer disparo dentro de un periodo */
hrtimer_start(&g->timer, g->periodo, HRTIMER_MODE_REL);
