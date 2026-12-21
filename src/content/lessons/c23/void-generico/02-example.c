int   n  = 42;
int  *pi = &n;
void *pv = pi;         // conversion implicita: legal y sin cast
int  *otra = pv;       // y de vuelta: otra == pi, garantizado
