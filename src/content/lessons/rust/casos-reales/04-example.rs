macro_rules! enum_nombrado {
    ($nombre:ident { $( $variante:ident ),+ $(,)? }) => {
        #[derive(Debug, Clone, Copy, PartialEq)]
        enum $nombre {
            $( $variante ),+
        }

        impl $nombre {
            fn nombre(&self) -> &'static str {
                match self {
                    $( $nombre::$variante => stringify!($variante), )+
                }
            }

            fn todas() -> &'static [$nombre] {
                &[ $( $nombre::$variante ),+ ]
            }
        }
    };
}

enum_nombrado!(Color { Rojo, Verde, Azul });

fn main() {
    assert_eq!(Color::Verde.nombre(), "Verde");
    assert_eq!(Color::todas().len(), 3);
}
