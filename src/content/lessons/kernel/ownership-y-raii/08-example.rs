let r = Registros::new(base, len)?;
liberar(r);   // r se MUEVE hacia liberar, que lo destruye al terminar
liberar(r);   // error[E0382]: use of moved value: `r`
