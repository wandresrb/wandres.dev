// NO ACTUALIZA: destructurar lee el valor una vez y pierde la arista
function Saludo({ nombre }: Props) { return <h1>Hola {nombre}</h1>; } // roto

// ARREGLADO: acceder por props mantiene la lectura dentro del scope reactivo
function Saludo(props: Props) { return <h1>Hola {props.nombre}</h1>; } // vivo
