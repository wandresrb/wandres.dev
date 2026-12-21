// Definir el esquema y escribir: la escritura local ya es el estado
const schema = {
  todos: s.table({ title: s.string(), done: s.boolean() }),
};
const app = s.defineApp(schema);

db.insert(app.todos, { title: "Enviarlo", done: false });

// Permisos por fila, declarados aparte del codigo de la interfaz
export default definePermissions(app, ({ policy, allOf, session }) => {
  const esInvitado = session.where({ authMode: "local-first" });
  policy.todos.allowRead.always();
  policy.todos.allowInsert.where(allOf([{ not: esInvitado }]));
});
