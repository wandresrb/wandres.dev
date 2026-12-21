// Legal en ESM: declaraciones estaticas, nivel superior, nombres literales
import { debounce } from './utils.js'
export const API = '/v1'

// Ilegal en ESM: no puedes condicionar ni calcular un import estatico
if (condicion) {
  import { algo } from './quiza.js'   // SyntaxError
}
