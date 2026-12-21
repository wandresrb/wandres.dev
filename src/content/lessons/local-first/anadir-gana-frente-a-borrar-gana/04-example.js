// La prueba que convierte una suposicion heredada en un hecho verificado
test("borrado concurrente en la version que usamos", () => {
  const a = crearDocumento();
  fijar(a, "tareas", ["pendiente"]);
  const b = clonar(a);             // las dos replicas parten del mismo estado

  borrarClave(a, "tareas");        // A elimina sin haber visto lo de B
  anadir(b, "tareas", "nueva");    // B escribe sin haber visto lo de A

  const fusion = unir(a, b);
  expect(leer(fusion, "tareas")).toMatchSnapshot(); // fija la semantica observada
});
