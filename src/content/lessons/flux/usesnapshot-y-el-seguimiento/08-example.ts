// menos fino: la dependencia vive en el padre y arrastra al hijo
function Padre() {
  const snap = useSnapshot(estado)
  return <Hijo nombre={snap.perfil.nombre} />
}

// mas fino: cada componente registra solo lo que mira
function Hijo() {
  const snap = useSnapshot(estado)
  return <span>{snap.perfil.nombre}</span>
}
