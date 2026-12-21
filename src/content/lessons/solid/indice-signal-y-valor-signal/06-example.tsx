<Index each={campos()}>
  {(campo, i) => (
    <input
      value={campo().valor}
      onInput={(e) => actualizar(i, e.currentTarget.value)}
    />
  )}
</Index>
