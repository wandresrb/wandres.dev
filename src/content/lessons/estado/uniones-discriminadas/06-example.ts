function render(p: Peticion<Usuario>): string {
  switch (p.estado) {
    case "inactiva":
      return "Pulsa para cargar";
    case "cargando":
      return "Cargando...";
    case "error":
      return `Fallo ${p.codigo}: ${p.mensaje}`; // datos no existe aquí
    case "exito":
      return `Hola ${p.datos.nombre}`; // mensaje no existe aquí
    default: {
      const imposible: never = p; // exhaustividad comprobada
      return imposible;
    }
  }
}
