let c = KBox::new(Conexion::nueva(), GFP_KERNEL)?;
consumir(c);              // `c` se MUEVE hacia consumir; aqui deja de existir

c.estado = Estado::Activa; // error[E0382]: borrow of moved value: `c`
