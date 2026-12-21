int dato = 0;
bool listo = false;

// hilo A
dato = 42;
listo = true;

// hilo B
while (!listo) { }
usar(dato);
