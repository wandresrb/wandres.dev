/* include/uapi/linux/sched.h */
#define CLONE_NEWTIME	0x00000080	/* relojes monotonic y boottime */
#define CLONE_NEWNS	0x00020000	/* montajes (el "NS" historico: mount) */
#define CLONE_NEWCGROUP	0x02000000	/* raiz de la jerarquia de cgroups */
#define CLONE_NEWUTS	0x04000000	/* hostname y domainname */
#define CLONE_NEWIPC	0x08000000	/* colas de mensajes, semaforos, shm */
#define CLONE_NEWUSER	0x10000000	/* mapeo de UIDs y GIDs, capabilities */
#define CLONE_NEWPID	0x20000000	/* numeracion de PIDs */
#define CLONE_NEWNET	0x40000000	/* interfaces, rutas, puertos, firewall */
