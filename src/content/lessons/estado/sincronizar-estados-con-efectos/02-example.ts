// Antipatron: copiar la prop al estado local mediante un efecto.
function PanelUsuario({ usuario }: { usuario: Usuario }) {
  const [nombre, setNombre] = useState(usuario.nombre)

  useEffect(() => {
    setNombre(usuario.nombre) // llega despues de pintar: un render de incoherencia
  }, [usuario.nombre])

  return <input value={nombre} onChange={e => setNombre(e.target.value)} />
}
