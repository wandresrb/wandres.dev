/* include/uapi/linux/netfilter.h: los cinco hooks, en orden de recorrido */
enum nf_inet_hooks {
	NF_INET_PRE_ROUTING,     /* recien llegado, ANTES de decidir ruta */
	NF_INET_LOCAL_IN,        /* la ruta dijo: es para un socket local */
	NF_INET_FORWARD,         /* la ruta dijo: es de paso, a otra interfaz */
	NF_INET_LOCAL_OUT,       /* generado aqui, antes de enrutarlo */
	NF_INET_POST_ROUTING,    /* a punto de salir por el cable */
};
