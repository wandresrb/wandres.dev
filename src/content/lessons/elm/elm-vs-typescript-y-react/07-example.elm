-- Un cambio de dominio en Elm: se toca el tipo y el compilador hace la lista
type Estado
    = Borrador
    | Enviado Instante
    | Entregado Instante
    | Devuelto Instante Motivo   -- variante nueva

-- Cada case del proyecto que no la trate deja de compilar,
-- incluidos los que estan en modulos que nadie recordaba
