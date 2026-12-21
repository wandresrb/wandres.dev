// Todas las cadenas sobre un alfabeto, por longitud y despues alfabeticamente.
function* cadenas(alfabeto: string[]): Generator<string> {
  let nivel = ['']
  while (true) {
    yield* nivel
    nivel = nivel.flatMap((s) => alfabeto.map((c) => s + c))
  }
}

const it = cadenas(['a', 'b'])
Array.from({ length: 7 }, () => it.next().value) // '', 'a', 'b', 'aa', 'ab', 'ba', 'bb'
