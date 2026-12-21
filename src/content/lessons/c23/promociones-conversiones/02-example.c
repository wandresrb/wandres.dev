unsigned char a = 200, b = 100;
a + b;                 // ambos se promocionan a int: vale 300, no 44

unsigned short x = 65535;     // en LP64, short mide 16 bits e int 32
x * x;                 // se promocionan a int con signo: 4294836225 NO cabe
                       // en int → desbordamiento con signo → comportamiento indefinido
