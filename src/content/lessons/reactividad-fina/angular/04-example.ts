@Component({ /* ... */ })
export class Panel {
  datos = signal<Fila[]>([]);

  constructor() {
    effect(() => {
      // creado en el contexto de inyeccion del componente:
      // se destruye cuando el componente se destruye
      guardar(this.datos());
    });
  }
}
