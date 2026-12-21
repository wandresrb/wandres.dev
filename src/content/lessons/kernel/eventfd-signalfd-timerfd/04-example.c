/* signalfd: recibir SIGINT y SIGTERM como datos, sin manejador asincrono */
sigset_t mask;
sigemptyset(&mask);
sigaddset(&mask, SIGINT);
sigaddset(&mask, SIGTERM);
sigprocmask(SIG_BLOCK, &mask, NULL);   /* imprescindible: bloquear la entrega clasica */

int sfd = signalfd(-1, &mask, SFD_NONBLOCK | SFD_CLOEXEC);
epoll_ctl(epfd, EPOLL_CTL_ADD, sfd, &(struct epoll_event){ .events = EPOLLIN, .data.fd = sfd });

/* en el bucle, al activarse sfd: */
struct signalfd_siginfo si;
read(sfd, &si, sizeof(si));            /* si.ssi_signo trae el numero de senal */
if (si.ssi_signo == SIGTERM)
	iniciar_apagado();
