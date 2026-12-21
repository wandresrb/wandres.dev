#define CAMPO(pref, nombre)  pref ## _ ## nombre

int CAMPO(usuario, edad);    /* declara: int usuario_edad; */
