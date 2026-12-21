// initWithContentsOfURL:options:error: se proyecta como constructor con nombres.
val datos = NSData(contentsOfURL = url, options = 0uL, error = null)

// stringWithFormat: es un metodo de clase, y aparece en el companion.
val texto = NSString.stringWithFormat("%d elementos", 7)

// dateByAddingTimeInterval: conserva el nombre y etiqueta el argumento.
val manana = NSDate().dateByAddingTimeInterval(86_400.0)
