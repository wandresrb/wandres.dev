/* Perillas heuristicas de la era CFS, todas eliminadas por EEVDF */
sysctl_sched_latency;            /* periodo objetivo (~6 ms) */
sysctl_sched_min_granularity;    /* rodaja minima (~0.75 ms) */
sysctl_sched_wakeup_granularity; /* cuanto adelanto exige expulsar al que corre */
/* mas: GENTLE_FAIR_SLEEPERS, creditos de sleeper, START_DEBIT... */
