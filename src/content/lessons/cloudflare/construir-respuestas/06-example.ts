// A mano: serializas y declaras el tipo tu mismo.
return new Response(JSON.stringify({ ok: true }), {
  status: 201,
  headers: { "Content-Type": "application/json" },
});

// Con el atajo: el mismo resultado, sin olvidos.
return Response.json({ ok: true }, { status: 201 });
