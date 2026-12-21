// mismo servicio + misma cuenta = el mismo elemento, se actualiza
Entry::new("dev.wandres.miapp", "ana@ejemplo.com")?.set_password(&testigo)?;

// cambia la cuenta y aparece un elemento nuevo; el de ana sigue en el llavero
Entry::new("dev.wandres.miapp", "luis@ejemplo.com")?.set_password(&otro)?;
