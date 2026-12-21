const usuarios = [{ activo: false }, { activo: true }, { activo: true }]

usuarios.every(u => u.activo) // false, tras mirar UNO
usuarios.some(u => u.activo) // true,  tras mirar DOS
usuarios.find(u => u.activo) // el testigo en persona
