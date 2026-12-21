// Roto: destructurar lee la prop una vez y pierde la reactividad
function Saludo({ nombre }: { nombre: string }) {
  return <h1>Hola {nombre}</h1>; // nombre nunca se actualiza
}

// Correcto: accede a props.nombre en el JSX, sigue vivo en el grafo
function Saludo(props: { nombre: string }) {
  return <h1>Hola {props.nombre}</h1>; // se actualiza al cambiar la prop
}
