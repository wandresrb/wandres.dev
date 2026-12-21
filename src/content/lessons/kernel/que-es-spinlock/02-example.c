/* la esencia conceptual de un spinlock */
while (test_and_set(&lock->val) == YA_COGIDO)
	cpu_relax();      /* PAUSE en x86: no martillees el bus mientras giras */
/* aquí dentro: exclusión mutua conseguida */
