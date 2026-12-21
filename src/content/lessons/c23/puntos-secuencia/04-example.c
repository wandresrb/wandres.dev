i = i + 1;           /* correcto: un solo efecto lateral sobre i          */
i++;  i = a[i];      /* correcto: el punto y coma separa las expresiones  */
i = (i++, i);        /* correcto: la coma secuencia el izquierdo antes    */
a[i++] = 0;          /* correcto: un solo acceso y un solo efecto sobre i */
