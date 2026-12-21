use std::error::Error;
use std::fmt;

#[derive(Debug)]
enum ErrorPedido {
    Vacio,
    CantidadInvalida { pedida: u32, maxima: u32 },
    SinStock(String),
}

impl fmt::Display for ErrorPedido {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ErrorPedido::Vacio => write!(f, "el pedido no contiene articulos"),
            ErrorPedido::CantidadInvalida { pedida, maxima } =>
                write!(f, "cantidad {pedida} invalida, el maximo es {maxima}"),
            ErrorPedido::SinStock(producto) =>
                write!(f, "sin stock del producto '{producto}'"),
        }
    }
}

impl Error for ErrorPedido {} // source por defecto: None
