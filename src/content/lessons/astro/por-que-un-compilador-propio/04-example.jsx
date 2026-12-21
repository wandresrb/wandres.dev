// JSX: el marcado ES JavaScript, se traduce a llamadas de funcion
function Saludo({ nombre }) {
  return <h1>Hola, {nombre}</h1>; // -> jsx('h1', { children: ['Hola, ', nombre] })
}
