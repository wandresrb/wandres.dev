'exterior: for fila in 0..alto {
    for col in 0..ancho {
        if tablero[fila][col] == objetivo {
            println!("hallado en {fila},{col}");
            break 'exterior;    // sale de AMBOS bucles de golpe
        }
        if col == saltar {
            continue 'exterior; // salta a la siguiente fila
        }
    }
}
