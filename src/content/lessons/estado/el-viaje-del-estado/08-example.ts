// Empobrecer en origen y reconstruir al llegar: contrato explicito
type PerfilPlano = { id: string; alta: string; etiquetas: string[] }

const aPlano = (p: Perfil): PerfilPlano => ({
  id: p.id,
  alta: p.alta.toISOString(),
  etiquetas: [...p.etiquetas],
})

const aRico = (p: PerfilPlano): Perfil => ({
  id: p.id,
  alta: new Date(p.alta),
  etiquetas: new Set(p.etiquetas),
})
