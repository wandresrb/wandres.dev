-- Usuarios que tienen TODOS los permisos del rol admin:
-- no existe ningun permiso de ese rol que al usuario le falte.
SELECT u.id FROM usuario u
WHERE NOT EXISTS (
  SELECT 1 FROM permiso_rol p WHERE p.rol = 'admin'
    AND NOT EXISTS (
      SELECT 1 FROM usuario_permiso up
      WHERE up.usuario = u.id AND up.permiso = p.permiso
    )
);
