// prepare devuelve un statement; bind rellena el marcador ?
const stmt = env.DB.prepare('SELECT id, email FROM usuarios WHERE email = ?').bind(correo);
