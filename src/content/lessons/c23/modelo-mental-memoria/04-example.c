int a = 1;
int b = 2;

int *pa = &a;
int *pb = &b;

// Aunque a y b esten contiguos en la pila, esto es
// comportamiento indefinido: pa solo referencia al objeto a.
// int valor = *(pa + 1);   // no es "b": es UB
