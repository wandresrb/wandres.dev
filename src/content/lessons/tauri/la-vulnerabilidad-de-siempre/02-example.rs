// mal: se construye una orden como cadena y se le da a un shell
let orden = format!("convertir '{}' salida.mp4", nombre_del_fichero);
Command::new("sh").args(["-c", &orden]).output()?;
