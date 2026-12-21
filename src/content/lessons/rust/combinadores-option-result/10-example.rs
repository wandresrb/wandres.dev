let o: Option<i32> = Some(3);
let r: Result<i32, &str> = o.ok_or("faltaba el valor");   // Ok(3)
let v: Result<i32, &str> = None.ok_or("faltaba el valor"); // Err("faltaba el valor")

// ok_or_else para construir el error de forma perezosa (igual que unwrap_or_else de 7.2)
let r2 = o.ok_or_else(|| format!("no encontrado a las {}", 12));
