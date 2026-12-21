typedef int Vector[10];

void f(Vector v);      /* NO recibe un array: el parametro decae a 'int *' */
const Vector cv;       /* array de 10 'const int', no un array constante */
Vector g(void);        /* ERROR: una funcion no puede devolver un array */
