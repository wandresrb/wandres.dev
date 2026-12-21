// mal: lee el getter UNA vez y guarda el dato
function Saludo(props: { nombre: string }) {
  const { nombre } = props;
  return <span>{nombre}</span>;
}
