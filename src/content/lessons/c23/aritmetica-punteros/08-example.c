#include <stddef.h>

// Version con indices: clara y perfectamente idiomatica.
long suma_indices(const int *v, size_t n)
{
    long total = 0;
    for (size_t i = 0; i < n; i++)
        total += v[i];
    return total;
}

// Version con punteros: la condicion usa el puntero uno mas alla.
long suma_punteros(const int *v, size_t n)
{
    long total = 0;
    for (const int *p = v; p != v + n; p++)
        total += *p;
    return total;
}
