use std::marker::PhantomData;

pub struct Si;
pub struct No;

pub struct Peticion<TieneUrl, TieneMetodo> {
    url: Option<String>,
    metodo: Option<String>,
    _u: PhantomData<TieneUrl>,
    _m: PhantomData<TieneMetodo>,
}

impl Peticion<No, No> {
    pub fn nueva() -> Peticion<No, No> {
        Peticion { url: None, metodo: None, _u: PhantomData, _m: PhantomData }
    }
}

impl<M> Peticion<No, M> {   // url solo se ofrece si aun no esta puesta
    pub fn url(self, u: &str) -> Peticion<Si, M> {
        Peticion { url: Some(u.into()), metodo: self.metodo, _u: PhantomData, _m: PhantomData }
    }
}

impl<U> Peticion<U, No> {   // metodo solo se ofrece si aun no esta puesto
    pub fn metodo(self, m: &str) -> Peticion<U, Si> {
        Peticion { url: self.url, metodo: Some(m.into()), _u: PhantomData, _m: PhantomData }
    }
}

impl Peticion<Si, Si> {     // construir SOLO existe con ambos campos puestos
    pub fn construir(self) -> String {
        format!("{} {}", self.metodo.unwrap(), self.url.unwrap())
    }
}
