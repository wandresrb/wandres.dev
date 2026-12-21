// El cliente nuevo debe leer datos escritos por el viejo, y viceversa
function leerTitulo(doc: DocTarea): string {
  // la version 2 renombro 'nombre' a 'titulo'; ambas deben coexistir
  return doc.titulo ?? doc.nombre ?? 'sin titulo'
}
// migrar de golpe romperia a quien aun corre v1 y sigue escribiendo 'nombre'
