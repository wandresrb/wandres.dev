// keyed: identidad por referencia; reordenar mueve nodos (For)
<For each={filas()}>{(fila) => <Fila dato={fila} />}</For>

// non-keyed: reutiliza el nodo por posicion; el dato es un signal (Index)
<Index each={filas()}>{(fila) => <Fila dato={fila()} />}</Index>
