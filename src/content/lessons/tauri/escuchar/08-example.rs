app.listen("frontend-listo", |evento| {
    println!("el frontend dice: {:?}", evento.payload());
});
