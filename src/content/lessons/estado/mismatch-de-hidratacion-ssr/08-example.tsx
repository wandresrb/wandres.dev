// SOLUCION 2: primer render neutro como el servidor, luego corrige.
function Tema() {
  const [montado, setMontado] = useState(false)
  const [oscuro, setOscuro] = useState(false) // neutro, igual que el servidor
  useEffect(() => {
    setOscuro(localStorage.getItem('tema') === 'oscuro')
    setMontado(true)
  }, [])
  return <html data-tema={oscuro ? 'oscuro' : 'claro'} data-listo={montado} />
}
