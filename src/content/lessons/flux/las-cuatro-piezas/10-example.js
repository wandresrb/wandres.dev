class ListaTareas extends React.Component {
  state = { tareas: storeTareas.obtenerTodas() };

  componentDidMount() {
    storeTareas.suscribir(() =>
      this.setState({ tareas: storeTareas.obtenerTodas() })
    );
  }

  // al interactuar, la vista NO muta el store: despacha una action
  alEnviar = (texto) => anadirTarea(texto);
}
