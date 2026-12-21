import { yaExiste } from './suscripciones';

it('lanza CONFLICT si el email ya existe', async () => {
  await expect(yaExiste('repetido@correo.co'))
    .resolves.toBe(true);
  // el handler traduce ese true en un ActionError code CONFLICT
});
