// el hijo es una funcion; recibe el item (como signal en For)
<For each={usuarios()}>
  {(u) => <li>{u.nombre}</li>}
</For>
