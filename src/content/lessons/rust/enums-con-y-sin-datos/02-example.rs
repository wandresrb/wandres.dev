enum Message {
    Quit,                        // variante unidad: no lleva datos
    Move { x: i32, y: i32 },     // variante struct: campos con nombre
    Write(String),               // variante tupla: un dato posicional
    ChangeColor(u8, u8, u8),     // variante tupla: tres datos
}
