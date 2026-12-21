unsigned long cookie = get_state_synchronize_rcu();  /* apunta el 'ahora' */
/* ...haces otro trabajo util mientras el mundo avanza... */
if (poll_state_synchronize_rcu(cookie))
	kfree(viejo);        /* ya paso un grace period: seguro, sin bloquear */
