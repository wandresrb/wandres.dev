// Prueba de solapamiento: dos sesiones distintas, una espera en medio
const [ra, rb] = await Promise.all([
  pedir('/perfil', { sesion: 'ana', retraso: 200 }),
  pedir('/perfil', { sesion: 'luis' }),
])

expect(ra).not.toContain('luis') // falla si el estado esta compartido
expect(rb).not.toContain('ana')
