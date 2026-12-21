// Alfa recto
{ color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' },
  alpha: { srcFactor: 'one',       dstFactor: 'one-minus-src-alpha' } }

// Alfa premultiplicado: los dos bloques identicos, y ahi esta la pista
{ color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
  alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } }
