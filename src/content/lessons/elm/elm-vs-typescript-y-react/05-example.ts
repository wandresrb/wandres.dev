// Exhaustividad en TypeScript: funciona, pero hay que pedirla
function ver(e: Estado): string {
  switch (e.tipo) {
    case "cargando": return "Cargando";
    case "cargado": return e.datos.nombre;
    default: {
      const imposible: never = e; // si falta una variante, aqui falla
      return imposible;
    }
  }
}
