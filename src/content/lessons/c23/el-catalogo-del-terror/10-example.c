int i = 0, v[4] = {0};

i = i++ + 1;          /* INDEFINIDO: dos escrituras a i sin secuenciar */
v[i] = i++;           /* INDEFINIDO: escritura y lectura sin secuenciar */
f(i++, i++);          /* INDEFINIDO: dos modificaciones de i en la llamada */

i++; i = i + 1;       /* correcto: el punto y coma secuencia */
int j = (i++, i);     /* correcto: el operador coma secuencia */
if (p && *p) { }      /* correcto: el and logico secuencia y cortocircuita */
