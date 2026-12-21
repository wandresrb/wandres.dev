progreso.onmessage = (m) => {
  switch (m.tipo) {
    case 'inicio': barra.mostrar(m.total); break;
    case 'avance': barra.set(m.hechos / m.total); break;
    case 'aviso':  lista.añadir(m.indice, m.motivo); break;
    case 'fin':    barra.ocultar(); resumen(m.total, m.fallidos); break;
  }
};
