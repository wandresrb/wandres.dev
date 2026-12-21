let canal = AsyncChannel<Trabajo>()
await canal.send(trabajo)     // suspende hasta que alguien lo recoge
