printf("%d\n", x);    // 42 (el valor)
printf("%p\n", (void*)&x); // la dirección de x
printf("%d\n", *p);   // 42 (dereferenciando p llegamos a x)
*p = 100;             // escribir a través del puntero
printf("%d\n", x);    // 100 — cambiamos x a través de p
