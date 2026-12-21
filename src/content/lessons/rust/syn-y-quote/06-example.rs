use proc_macro::TokenStream;
use syn::{parse_macro_input, DeriveInput};
use quote::quote;

#[proc_macro_derive(Resumen)]
pub fn derivar_resumen(input: TokenStream) -> TokenStream {
    let ast = parse_macro_input!(input as DeriveInput); // 1. PARSEAR (syn)
    let nombre = &ast.ident;

    let salida = quote! {                                // 2. TRANSFORMAR + 3. EMITIR (quote)
        impl #nombre {
            fn resumen() -> &'static str {
                stringify!(#nombre)
            }
        }
    };

    salida.into() // proc_macro2::TokenStream -> proc_macro::TokenStream
}
