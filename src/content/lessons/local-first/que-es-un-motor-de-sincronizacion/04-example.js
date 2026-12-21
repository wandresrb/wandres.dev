// El contrato minimo. Todo lo demas es implementacion o producto.
const motor = {
  leer: (consulta) => copiaLocal.ejecutar(consulta),      // 1: sin red, nunca falla por red
  escribir: (mutacion) => {                                // 2: optimista y durable
    copiaLocal.aplicar(mutacion);
    return cola.encolarDurable(mutacion);
  },
  enviar: async () => {                                    // 3: aprende el destino
    for (const m of await cola.pendientes()) {
      const veredicto = await red.enviar(m);               // aceptada, rechazada o transformada
      await cola.resolver(m.id, veredicto);
    }
  },
  recibir: async (punto) => {                              // 4: reanudable desde un punto
    const { cambios, siguiente } = await red.desde(punto);
    copiaLocal.integrar(cambios);
    return siguiente;
  },
};
