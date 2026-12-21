// tipa la fila para que el editor conozca sus columnas
type Usuario = { id: number; email: string; creado_en: string };
const usuario = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(id).first<Usuario>();
