/* Con rama: coste probabilistico, entre 0 y 20 ciclos por iteracion. */
if (v[i] >= 128) s += v[i];

/* Sin rama, con mascara: coste fijo, 3 o 4 ciclos, sin especulacion. */
int64_t m = -(int64_t)(v[i] >= 128);   /* 0 o -1, es decir todo bits a uno */
s += v[i] & m;

/* Sin rama, dejando que el compilador emita cmov. */
s += (v[i] >= 128) ? v[i] : 0;
