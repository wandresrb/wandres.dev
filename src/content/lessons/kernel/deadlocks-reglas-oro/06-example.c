/* CPU0 */                     /* CPU1 */
spin_lock(&A);                 spin_lock(&B);
spin_lock(&B);  /* espera B */ spin_lock(&A);  /* espera A */
