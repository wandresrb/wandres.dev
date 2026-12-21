function BotonTema() {
  const alternar = useSesion((s) => s.alternarTema)  // selector: solo esta funcion
  return <button onClick={alternar}>cambiar tema</button>
}
