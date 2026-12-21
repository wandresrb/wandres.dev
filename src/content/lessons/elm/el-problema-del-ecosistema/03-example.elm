-- Actualizar una dependencia: el peor caso lo enumera el compilador
-- elm bump calcula la version comparando interfaces publicas
-- Un cambio incompatible no puede publicarse como parche

-- Y una dependencia no puede hacer esto, porque el lenguaje no lo permite:
--   leer variables de entorno
--   abrir una conexion de red por su cuenta
--   ejecutar un script durante la instalacion
