/* MAL: pide medio root para una operacion de red */
if (!capable(CAP_SYS_ADMIN))
	return -EPERM;

/* BIEN: exige exactamente el poder que la operacion necesita */
if (!capable(CAP_NET_ADMIN))
	return -EPERM;
