// regla verificable: nadie importa el interior de otro dominio
// eslint no-restricted-imports:
//   patrones prohibidos -> src/dominios/*/!(index)*
//   motivo -> preservar la libertad de reorganizar el interior sin coordinar

// regla verificable: el estado remoto no se copia a ambitos de cliente
//   prohibido -> asignar el resultado de useQuery a un store global
//   motivo -> dos copias del mismo dato divergen en cuanto una se invalida
