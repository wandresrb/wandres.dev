-- Un test de update es aritmetica: sin mocks, sin setup, sin mundo
prueba : Bool
prueba =
    update Incrementar { cuenta = 0 } == { cuenta = 1 }
