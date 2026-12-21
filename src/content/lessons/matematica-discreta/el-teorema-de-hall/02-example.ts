type Bip = Map<string, string[]> // el mismo de la leccion 36.2

function cuelloDeBotella(g: Bip, pareja: Map<string, string>, libre: string) {
  const grupo = new Set([libre])
  const soloPueden = new Set<string>()
  const cola = [libre]
  while (cola.length > 0) {
    for (const v of g.get(cola.pop()!) ?? []) {
      if (soloPueden.has(v)) continue
      soloPueden.add(v)
      const u = pareja.get(v)! // saturado: lo garantiza Berge
      grupo.add(u)
      cola.push(u)
    }
  }
  return { grupo: [...grupo], soloPueden: [...soloPueden] }
}
