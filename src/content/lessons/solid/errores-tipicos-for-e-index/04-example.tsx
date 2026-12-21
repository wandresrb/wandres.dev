// INUTIL: key no es una prop de For ni del hijo, se ignora
<For each={items()}>
  {(item) => <li key={item.id}>{item.texto}</li>}
</For>
