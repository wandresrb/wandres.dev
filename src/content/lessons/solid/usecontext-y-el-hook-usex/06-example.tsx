const SesionContext = createContext<Sesion>(); // sin default -> Sesion | undefined

function Cabecera() {
  const sesion = useContext(SesionContext);
  return <span>{sesion.usuario.nombre}</span>; // si falta el Provider: crash aqui
}
