use proc_macro::TokenStream;

#[proc_macro_attribute]
pub fn mi_atributo(attr: TokenStream, item: TokenStream) -> TokenStream {
    // attr: los argumentos del atributo, p. ej. lo que va entre parentesis.
    // item: el item anotado, que devolvemos reemplazado.
    item
}
