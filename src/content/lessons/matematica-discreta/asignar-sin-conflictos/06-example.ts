type Informe = {
  asignado: Map<string, string>
  sinAsignar: string[]
  cuellos: { grupo: string[]; soloPueden: string[] }[]
}
