if (!capable(CAP_NET_ADMIN))
	return -EPERM;        /* no tiene el permiso de administrar red */
