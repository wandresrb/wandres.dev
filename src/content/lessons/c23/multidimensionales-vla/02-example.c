int m[3][4] = {
    {  0,  1,  2,  3 },
    { 10, 11, 12, 13 },
    { 20, 21, 22, 23 },
};

sizeof m;      /* 48: tres filas de cuatro int */
sizeof m[0];   /* 16: una fila entera */
sizeof m[0][0];/*  4: un elemento */
