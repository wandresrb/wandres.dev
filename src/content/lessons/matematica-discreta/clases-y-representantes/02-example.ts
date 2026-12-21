const clave = (s: string) => s.normalize('NFC').trim().toLowerCase()
const idempotente = (s: string) => clave(clave(s)) === clave(s)
