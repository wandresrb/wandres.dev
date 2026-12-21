// pinta la lista anterior mientras la busqueda nueva viaja; sin fallback, sin parpadeo
const lista = () => resultados.latest ?? [];

return <For each={lista()}>{(fila) => <Fila dato={fila} />}</For>;
