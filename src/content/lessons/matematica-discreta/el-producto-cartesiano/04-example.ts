const pares = A.flatMap((a) => B.map((b) => [a, b] as const))
pares.length === A.length * B.length // siempre
