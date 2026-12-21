/* include/linux/sched.h: valores de ->__state */
#define TASK_RUNNING            0x00000000  /* lista: corriendo o esperando turno */
#define TASK_INTERRUPTIBLE      0x00000001  /* durmiendo; despierta con evento o senal */
#define TASK_UNINTERRUPTIBLE    0x00000002  /* durmiendo; ignora senales (estado D) */
#define __TASK_STOPPED          0x00000004  /* detenida por SIGSTOP */
#define __TASK_TRACED           0x00000008  /* detenida bajo ptrace */
#define TASK_DEAD               0x00000080  /* saliendo, aun no cosechada */
#define TASK_NOLOAD             0x00000400  /* no cuenta para la carga media */
#define TASK_IDLE               (TASK_UNINTERRUPTIBLE | TASK_NOLOAD)
