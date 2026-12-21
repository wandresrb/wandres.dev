char a = 100, b = 100;
char c = a + b;      // a y b se promocionan a int: 200, que cabe en int
                     // pero al asignar a char (a menudo 8 bits con signo)
                     // 200 no cabe → resultado dependiente de implementación
