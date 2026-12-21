// El evento describe la intencion; el materializador la proyecta sobre la tabla
export const events = {
  todoCreated: Events.synced({
    name: "v1.TodoCreated",
    schema: Schema.Struct({ id: Schema.String, text: Schema.String }),
  }),
};

export const materializers = State.SQLite.materializers(events, {
  [events.todoCreated.name]: defineMaterializer(
    events.todoCreated,
    ({ id, text }) => todos.insert({ id, text }),
  ),
});

// El identificador se genera fuera y viaja dentro del evento
store.commit(events.todoCreated({ id: nanoid(), text: "Comprar pan" }));
