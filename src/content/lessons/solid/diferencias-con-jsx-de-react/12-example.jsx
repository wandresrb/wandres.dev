// en Index el item llega como signal: color() lee el valor de la fila
<Index each={colores()}>
  {(color, i) => <li>{i + 1}: {color()}</li>}
</Index>
