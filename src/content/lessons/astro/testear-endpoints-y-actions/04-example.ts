import { POST } from './notas';

it('crea una nota y responde 201', async () => {
  const request = new Request('http://local/api/notas', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ titulo: 'Comprar pan' }),
  });

  const res = await POST({ request } as any);

  expect(res.status).toBe(201);
  expect(res.headers.get('content-type')).toContain('application/json');
  const nota = await res.json();
  expect(nota.titulo).toBe('Comprar pan');
});
