const [vista, setVista] = createSignal<Component>(Tabla);
<Dynamic component={vista()} datos={datos()} />;
// setVista(Grafico): Tabla se desecha por completo y Grafico se crea limpio.
