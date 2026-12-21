#define SECCOMP_RET_KILL_PROCESS  0x80000000U  /* mata el proceso entero */
#define SECCOMP_RET_KILL_THREAD   0x00000000U  /* mata solo el hilo */
#define SECCOMP_RET_TRAP          0x00030000U  /* SIGSYS sincrono */
#define SECCOMP_RET_ERRNO         0x00050000U  /* falla con el errno indicado */
#define SECCOMP_RET_USER_NOTIF    0x7fc00000U  /* delegar a un supervisor */
#define SECCOMP_RET_TRACE         0x7ff00000U  /* ceder a un ptracer */
#define SECCOMP_RET_LOG           0x7ffc0000U  /* permitir y registrar */
#define SECCOMP_RET_ALLOW         0x7fff0000U  /* permitir */
