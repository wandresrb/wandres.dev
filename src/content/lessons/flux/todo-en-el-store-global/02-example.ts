// Inventario tipico: de siete campos, solo dos pertenecen al store.
interface RootState {
  sesion: { usuario: Usuario | null }           // global: transversal
  tema: 'claro' | 'oscuro'                      // global: preferencia
  modalAbierto: boolean                         // local: muere con la vista
  pestanaActiva: string                         // URL: debe viajar en enlace
  filtros: { texto: string; estado: string }    // URL: recargable
  formulario: { nombre: string; email: string } // local: borrador efimero
  usuarios: { lista: Usuario[]; cargando: boolean } // cache de servidor
}
