// dos componentes lejanos piden el mismo dato: una sola peticion, sin copiarlo a un store
function Cabecera() {
  const { data } = useQuery({ queryKey: ['perfil'], queryFn: traerPerfil })
  return <span>{data?.nombre}</span>
}

function Ajustes() {
  const { data } = useQuery({ queryKey: ['perfil'], queryFn: traerPerfil })
  return <Formulario perfil={data} />
}
