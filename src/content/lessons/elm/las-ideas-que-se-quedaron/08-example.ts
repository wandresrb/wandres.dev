// Una garantia sin mecanismo es una intencion; con mecanismo, es una regla
export default {
  rules: {
    'no-restricted-imports': ['error', {
      paths: ['node:crypto', 'axios'],
      // en los ficheros de transicion, ningun efecto puede entrar
    }],
    '@typescript-eslint/switch-exhaustiveness-check': 'error',
  },
}
