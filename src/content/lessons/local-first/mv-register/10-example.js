// INCORRECTO: la resolucion no domina a lo que resolvio
function resolverMal(reg, replica, elegido) {
  return { entradas: [{ valor: elegido, vv: { [replica]: 1 } }] };
}

// CORRECTO: resolver es asignar habiendo visto la anticadena entera
function resolver(reg, replica, elegido) {
  return asignarMV(reg, replica, elegido); // el vector base domina a todos los hermanos
}
