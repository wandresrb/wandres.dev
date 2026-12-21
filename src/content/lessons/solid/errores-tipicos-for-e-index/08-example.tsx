// For: item es un VALOR, no lo llames como funcion
<For each={objs()}>{(o) => <li>{o.nombre}</li>}</For>    // correcto
<For each={objs()}>{(o) => <li>{o().nombre}</li>}</For>  // revienta: o no es funcion

// Index: item es un ACCESSOR, llámalo siempre
<Index each={nums()}>{(n) => <li>{n()}</li>}</Index>     // correcto
<Index each={nums()}>{(n) => <li>{n}</li>}</Index>       // muestra la funcion, no el numero
