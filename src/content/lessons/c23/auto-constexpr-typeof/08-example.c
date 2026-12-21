int a = 5;
typeof(a) b = 10;             // int
typeof(int *) p = &a;         // int*

const int c = 1;
typeof(c)        d = 2;       // const int: conserva los calificadores
typeof_unqual(c) e = 3;       // int: los descarta, incluido _Atomic
