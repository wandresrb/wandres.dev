it('rechaza un cuerpo invalido con 400', async () => {
  const request = new Request('http://local/api/notas', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}), // falta titulo
  });

  const res = await POST({ request } as any);
  expect(res.status).toBe(400);
});
