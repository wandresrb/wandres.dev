/* AoS: 40 bytes por particula, el bucle usa 4. */
struct particula { float x, y, z, vx, vy, vz; uint32_t id, flags, pad0, pad1; };
struct particula p[N];
for (size_t i = 0; i < N; i++) suma += p[i].x;   /* usa 4 de cada 64 bytes */

/* SoA: el bucle recorre memoria densa y ademas se vectoriza solo. */
struct nube { float *x, *y, *z, *vx, *vy, *vz; };
for (size_t i = 0; i < N; i++) suma += nube.x[i]; /* usa 64 de cada 64 bytes */
