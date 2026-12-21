// For: valor estatico, indice reactivo
<For each={items()}>
  {(item, indice) => <li>{indice()}: {item.nombre}</li>}
</For>

// Index: valor reactivo, indice estatico
<Index each={items()}>
  {(item, indice) => <li>{indice}: {item().nombre}</li>}
</Index>
