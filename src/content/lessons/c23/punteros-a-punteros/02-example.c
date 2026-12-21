int    n = 42;
int   *p = &n;      // p contiene la direccion de n
int  **q = &p;      // q contiene la direccion de p

printf("%d\n", n);      // 42
printf("%d\n", *p);     // 42
printf("%d\n", **q);    // 42
*q = nullptr;           // modifica p, no n
