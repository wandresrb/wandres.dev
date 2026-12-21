// Regla de importacion que convierte la convencion en un error de lint.
export const zonasRestringidas = [
  {
    target: './src/features/carrito',
    from: './src/features/usuarios',
    except: ['./index.ts'],
    message: 'importa solo desde el indice publico de la funcionalidad',
  },
]
