atomic_or(0x4, &flags);       /* flags |= 0x4, atomico */
atomic_and(~0x1u, &flags);    /* flags &= ~0x1 */
atomic_xor(0x2, &flags);      /* flags ^= 0x2 */
int antes = atomic_fetch_or(0x8, &flags);  /* aplica y devuelve el valor previo */
