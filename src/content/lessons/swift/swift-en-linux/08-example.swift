DispatchQueue.main.async { print("esto no se imprime nunca") }
dispatchMain()   // sin esta linea, el trabajo encolado en main no corre jamas
