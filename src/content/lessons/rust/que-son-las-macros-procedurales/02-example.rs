use proc_macro::TokenStream;

// 1. Derive: se activa con #[derive(MiTrait)] sobre un struct o enum.
//    Recibe el item anotado; su salida se ANADE junto a el (no lo sustituye).
#[proc_macro_derive(MiTrait)]
pub fn derivar_mitrait(input: TokenStream) -> TokenStream {
    TokenStream::new() // aqui se generaria, p. ej., un impl MiTrait for ...
}

// 2. Attribute: se activa con #[mi_atributo] sobre casi cualquier item.
//    attr son los tokens del propio atributo; item es lo anotado, que se REEMPLAZA.
#[proc_macro_attribute]
pub fn mi_atributo(attr: TokenStream, item: TokenStream) -> TokenStream {
    item // por ahora, devuelve el item intacto
}

// 3. Function-like: se activa con mi_macro!(...) en cualquier posicion.
//    Recibe los tokens entre los delimitadores; los reemplaza por su salida.
#[proc_macro]
pub fn mi_macro(input: TokenStream) -> TokenStream {
    input
}
