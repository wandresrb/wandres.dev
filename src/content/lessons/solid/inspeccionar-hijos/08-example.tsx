function Menu(props: { children: JSX.Element }) {
  const items = children(() => props.children);
  return (
    <ul role="menu">
      <For each={items.toArray()}>
        {(item) => <li role="menuitem" class="item">{item}</li>}
      </For>
    </ul>
  );
}
