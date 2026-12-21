export const server = {
  tareas: {
    crear: defineAction({ /* ... */ }),
    borrar: defineAction({ /* ... */ }),
  },
};
// En el cliente: await actions.tareas.crear({ /* ... */ })
