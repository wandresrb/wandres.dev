// una sesion enruta las lecturas a una replica cercana, con consistencia secuencial
const marca = request.headers.get('x-d1-bookmark') ?? 'first-unconstrained';
const session = env.DB.withSession(marca);
const { results } = await session.prepare('SELECT * FROM productos WHERE categoria = ?').bind('bebidas').all();
