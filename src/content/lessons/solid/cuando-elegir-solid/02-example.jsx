// Cada celda atada a su dato: actualizar una no recorre las otras 999.
<For each={filas()}>
  {(fila) => <Celda valor={fila.precio} />}
</For>
