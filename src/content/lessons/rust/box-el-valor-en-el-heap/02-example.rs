fn main() {
    let en_heap: Box<i32> = Box::new(5);
    println!("{en_heap}");       // Deref a &i32: imprime 5
    let n = *en_heap + 1;        // *en_heap desreferencia al i32 alojado
    println!("{n}");
} // al salir de scope, el Drop de Box libera la memoria
