use proc_macro::TokenStream;
use syn::{parse_macro_input, DeriveInput};

#[proc_macro_derive(Resumen)]
pub fn derivar_resumen(input: TokenStream) -> TokenStream {
    // Parseo: los tokens del struct/enum anotado se elevan a un AST tipado.
    let ast: DeriveInput = parse_macro_input!(input as DeriveInput);

    let nombre = &ast.ident;      // el identificador del tipo, p. ej. Usuario
    let generics = &ast.generics; // sus parametros genericos, si los hay
    let datos = &ast.data;        // Data::Struct, Data::Enum o Data::Union

    // ... aqui iria la transformacion y la emision ...
    let _ = (nombre, generics, datos);
    TokenStream::new()
}
