struct Conteo {
    palabra: String,
    veces: usize,
}

fn main() {
    let texto = "el sol y el mar y el cielo";
    let mut conteos: Vec<Conteo> = Vec::new();
    for palabra in texto.split(' ') {
        let mut estaba = false;
        for c in &mut conteos {
            if c.palabra == palabra {
                c.veces += 1;
                estaba = true;
                break;
            }
        }
        if !estaba {
            conteos.push(Conteo {
                palabra: palabra.to_string(),
                veces: 1,
            });
        }
    }
    for c in &conteos {
        println!("{} {}", c.palabra, c.veces);
    }
}
