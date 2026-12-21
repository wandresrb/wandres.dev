use quote::quote;
use proc_macro2::TokenStream as TokenStream2;

fn generar(nombre: &syn::Ident, campos: &[syn::Ident]) -> TokenStream2 {
    quote! {
        impl #nombre {
            fn describir(&self) -> String {
                let mut partes: Vec<String> = Vec::new();
                #(
                    partes.push(format!("{}={:?}", stringify!(#campos), self.#campos));
                )*
                partes.join(", ")
            }
        }
    }
}
