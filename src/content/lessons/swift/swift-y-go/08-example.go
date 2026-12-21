f, err := os.Open(ruta)
if err != nil { return fmt.Errorf("abriendo %s: %w", ruta, err) }
defer f.Close()
