// el presupuesto real de una migracion, en semanas de equipo
interface Presupuesto {
  conversion: number      // lo unico que suele estimarse
  revision: number        // leer, discutir y corregir cada cambio
  arrastre: number        // funcionalidades ralentizadas mientras conviven dos modelos
  incidencias: number     // bugs silenciosos descubiertos despues de desplegar
  oportunidad: number     // lo que no se construye: la partida mayor y la nunca escrita
}

const total = (p: Presupuesto) =>
  p.conversion + p.revision + p.arrastre + p.incidencias + p.oportunidad
