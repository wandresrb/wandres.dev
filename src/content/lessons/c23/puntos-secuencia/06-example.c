/* NO ESPECIFICADO: el orden de las llamadas no esta fijado,
   pero no se intercalan y el programa es valido            */
int total = leer_sensor() + leer_reloj();

/* INDEFINIDO: dos efectos laterales sobre el mismo objeto
   sin secuenciacion entre ellos                            */
int x = contador++ + contador++;
