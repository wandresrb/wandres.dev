// Componente de servidor: el dato se resuelve aqui y nunca cruza como estado
async function Pedidos() {
  const pedidos = await traerPedidos();   // ocurre en el servidor
  return <Lista pedidos={pedidos} />;
}
