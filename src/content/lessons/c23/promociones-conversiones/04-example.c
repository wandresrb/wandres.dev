int s = -1;
unsigned u = 1;
s < u;                 // false: -1 se vuelve 4294967295

int n = -1;
n < sizeof(int);       // false por lo mismo: sizeof devuelve size_t
