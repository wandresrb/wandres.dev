// Versión que POSEE: sin lifetimes, autónoma, guardable en cualquier parte.
struct ParserDueno {
    input: String,   // el struct es dueño de su texto
    pos: usize,
}

fn crear() -> ParserDueno {
    ParserDueno { input: String::from("dato local"), pos: 0 }
    // devolver esto es legal: no hay referencia que pueda colgar
}
