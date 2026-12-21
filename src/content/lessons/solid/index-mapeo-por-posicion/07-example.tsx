// Index brilla cuando la longitud crece o mengua por el final
setCampos((c) => [...c, ""]);        // anade una fila vacia, las demas intactas
setCampos((c) => c.slice(0, -1));    // quita la ultima, limpia su owner
