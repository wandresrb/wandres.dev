<For each={items()}>
  {(item) => <li ref={(el) => registrar(item.id, el)}>{item.nombre}</li>}
</For>
