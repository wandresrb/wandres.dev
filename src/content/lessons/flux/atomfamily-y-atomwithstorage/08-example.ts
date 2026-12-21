const notaAtom = atomFamily((id: string) =>
  atomWithStorage(`nota:${id}`, ''),
)
