void f(int arr[10]);   /* el compilador lo reescribe como int *arr */
void g(int arr[]);     /* identico al anterior */
void h(int *arr);      /* la misma funcion, sin disfraz */
