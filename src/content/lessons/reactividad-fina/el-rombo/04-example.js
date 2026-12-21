const usuario = senal({ nombre: 'Ana', rol: 'editor' });
const nombre = memo(() => usuario().nombre);
const permisos = memo(() => calcularPermisos(usuario().rol));
const cabecera = memo(() => `${nombre()} ${permisos().puedeEditar ? '(editor)' : ''}`);
