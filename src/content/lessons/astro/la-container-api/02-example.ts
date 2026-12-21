// src/components/Boton.test.ts
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, it, expect } from 'vitest';
import Boton from './Boton.astro';

describe('Boton', () => {
  it('renderiza el texto del slot dentro de un button', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Boton, {
      slots: { default: 'Enviar' },
    });
    expect(html).toContain('<button');
    expect(html).toContain('Enviar');
  });
});
