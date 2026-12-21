lista.marcar(id, true);                       // la interfaz responde al instante
try {
  const real = await commands.marcarResuelto(id);
  lista.reemplazar(real);                     // la verdad, cuando llega
} catch (e) {
  lista.marcar(id, false);                    // deshacer: el core dijo que no
  avisar(e.message);
}
