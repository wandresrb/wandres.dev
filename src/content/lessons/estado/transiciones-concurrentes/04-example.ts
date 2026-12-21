// Consumidor que no controla el origen: difiere el valor recibido
// y deduce el estado pendiente comparando lo diferido con lo actual.
function Resultados({ consulta }: { consulta: string }) {
  const diferida = useDeferredValue(consulta)
  const obsoleta = diferida !== consulta
  const items = useResultados(diferida)   // la parte cara del arbol

  return (
    <section aria-busy={obsoleta} data-obsoleta={obsoleta}>
      <Lista items={items} />
    </section>
  )
}

// La senal semantica va en el atributo, no solo en la opacidad:
// un lector de pantalla debe enterarse de que el contenido esta cambiando.
