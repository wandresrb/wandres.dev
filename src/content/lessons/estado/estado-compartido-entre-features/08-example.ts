// sintoma: el tipo compartido acumula campos de todos los equipos
type EstadoGlobal = {
  usuario: Usuario
  tema: Tema
  ultimoPedidoVisto: string | null      // anadido por checkout hace un ano
  bannerCerrado: boolean                // anadido por growth
  borradorComentario: string            // anadido por soporte, ya sin uso
}

// remedio: ambitos con nombre y dueno, no un objeto unico
type Sesion = { usuario: Usuario; permisos: ReadonlySet<Permiso> }
type Apariencia = { tema: Tema; densidad: Densidad }
