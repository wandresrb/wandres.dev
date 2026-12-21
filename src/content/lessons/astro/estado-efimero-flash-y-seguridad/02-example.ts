// en el handler del POST: deja el mensaje y redirige
context.session?.set('flash', 'Guardado con éxito');
return context.redirect('/perfil');
