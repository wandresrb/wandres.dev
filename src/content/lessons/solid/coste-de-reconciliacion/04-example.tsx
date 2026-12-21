// CORRECTO: For difea por referencia y solo toca el delta
<ul>
  <For each={items()}>
    {(it) => <li>{it.texto}</li>}
  </For>
</ul>
