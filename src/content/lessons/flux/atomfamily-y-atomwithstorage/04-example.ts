const tareaAtom = atomFamily((id: string) => atom({ hecha: false }))

// eliminar una entrada concreta cuando su elemento desaparece del dominio
tareaAtom.remove('t-42')

// recortar por criterio: por ejemplo, todo lo creado antes de un instante
tareaAtom.setShouldRemove((creadoEn, _id) => Date.now() - creadoEn > 300_000)
