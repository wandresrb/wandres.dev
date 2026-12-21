// localStorage: sincrono, solo texto. Serializas tu mismo.
localStorage.setItem('tema', JSON.stringify({ modo: 'oscuro' }))
const tema = JSON.parse(localStorage.getItem('tema') ?? '{}')

// IndexedDB via un wrapper como idb-keyval: asincrono, estructurado.
import { get, set } from 'idb-keyval'
await set('borrador', { titulo: 'Nota', cuerpo: '...', adjuntos: [blob] })
const borrador = await get('borrador') // objeto real, sin JSON.parse
