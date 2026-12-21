impl Rectangulo {
    fn en_cuadrado(self) -> Rectangulo {
        let lado = self.ancho.max(self.alto);
        Rectangulo { ancho: lado, alto: lado }
    }
}

let r = Rectangulo { ancho: 3.0, alto: 4.0 };
let c = r.en_cuadrado();   // 'r' se consume aquí
// usar 'r' de nuevo sería error de compilación
