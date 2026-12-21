-- Por capa tecnica: un cambio toca cinco carpetas
src/Types/Pedido.elm
src/Decoders/Pedido.elm
src/Views/PedidoView.elm

-- Por dominio: lo que cambia junto vive junto
src/Pedido.elm             -- tipo opaco, invariantes, operaciones
src/Pedido/Json.elm        -- codificar y decodificar
src/Pedido/Vista.elm       -- funciones de vista, sin estado
src/Pagina/Checkout.elm    -- estado de pantalla, usa Pedido
