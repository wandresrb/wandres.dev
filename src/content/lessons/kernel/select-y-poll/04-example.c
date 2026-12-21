struct pollfd {
	int   fd;        /* descriptor a vigilar          */
	short events;    /* lo que pido: POLLIN, POLLOUT   */
	short revents;   /* lo que el kernel devuelve      */
};
