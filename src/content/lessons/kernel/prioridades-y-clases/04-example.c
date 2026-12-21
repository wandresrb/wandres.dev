#define MAX_RT_PRIO      100                              /* 0..99: banda RT */
#define MAX_PRIO         (MAX_RT_PRIO + NICE_WIDTH)       /* 140 */
#define DEFAULT_PRIO     (MAX_RT_PRIO + NICE_WIDTH / 2)   /* 120 = nice 0 */
#define NICE_TO_PRIO(n)  ((n) + DEFAULT_PRIO)             /* nice -> 100..139 */
