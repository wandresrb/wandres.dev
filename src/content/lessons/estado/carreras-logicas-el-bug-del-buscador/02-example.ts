// El buscador ingenuo. Cada pulsacion lanza una peticion nueva.
// La casilla resultados no pertenece a nadie: la ocupa quien llega el ultimo.
useEffect(() => {
  buscar(consulta).then(r => setResultados(r))
}, [consulta])

// Con consulta = "rea" y despues "react", el navegador tiene dos peticiones
// en vuelo. Si la de "rea" tarda 400 ms y la de "react" tarda 90 ms,
// el usuario ve la caja con react y la lista con los resultados de rea.
