// "Over" con alfa recto: lo que produce un fragment shader normal.
const over = { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' },
               alpha: { srcFactor: 'one',       dstFactor: 'one-minus-src-alpha' } };

// "Over" con alfa premultiplicado. El de la leccion siguiente.
const overPremultiplicado =
              { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } };

// Aditivo: fuego, chispas, luz. Independiente del orden.
const aditivo = { color: { srcFactor: 'one', dstFactor: 'one' },
                  alpha: { srcFactor: 'one', dstFactor: 'one' } };

// Multiplicativo: sombras de contacto, tintado. Tambien independiente del orden.
const multiplicativo = { color: { srcFactor: 'dst', dstFactor: 'zero' },
                         alpha: { srcFactor: 'dst', dstFactor: 'zero' } };

// Maximo: acumular la envolvente de varias contribuciones sin saturar.
const maximo = { color: { operation: 'max', srcFactor: 'one', dstFactor: 'one' },
                 alpha: { operation: 'max', srcFactor: 'one', dstFactor: 'one' } };
