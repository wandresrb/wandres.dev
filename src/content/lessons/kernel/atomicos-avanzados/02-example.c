/* atomic_cmpxchg(v, old, new):
 *   si *v == old, escribe new en *v.
 *   devuelve SIEMPRE el valor que habia en *v (haya cambiado o no).
 * Todo ello de forma atomica e indivisible. */
