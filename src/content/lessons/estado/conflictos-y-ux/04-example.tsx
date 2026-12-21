type EnVuelo = "guardando" | "guardado" | "fallido";

function Fila({ texto, estado, onReintentar }) {
  return (
    <li style={{ opacity: estado === "guardando" ? 0.5 : 1 }}>
      {texto}
      {estado === "guardando" && <small> guardando...</small>}
      {estado === "fallido" && <button onClick={onReintentar}>reintentar</button>}
    </li>
  );
}
