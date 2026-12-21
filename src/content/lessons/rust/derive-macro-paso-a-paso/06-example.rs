use proc_macro::TokenStream;
use quote::quote;
use syn::{parse_macro_input, Data, DeriveInput, Fields};

#[proc_macro_derive(Getters)]
pub fn derivar_getters(input: TokenStream) -> TokenStream {
    // 1. PARSEAR: los tokens del struct anotado se elevan a un AST tipado.
    let ast = parse_macro_input!(input as DeriveInput);
    let nombre = &ast.ident;

    // 2. EXTRAER: solo soportamos structs con campos nombrados.
    let campos = match &ast.data {
        Data::Struct(datos) => match &datos.fields {
            Fields::Named(nombrados) => &nombrados.named,
            _ => panic!("Getters exige un struct con campos nombrados"),
        },
        _ => panic!("Getters solo se aplica a structs"),
    };

    // 3. ITERAR: un fragmento de codigo (un getter) por cada campo.
    let getters = campos.iter().map(|campo| {
        let ident = campo.ident.as_ref().unwrap(); // el nombre del campo
        let tipo = &campo.ty;                       // el tipo del campo
        quote! {
            pub fn #ident(&self) -> &#tipo {
                &self.#ident
            }
        }
    });

    // 4. RESPETAR GENERICOS: descomponer <T>, <T: Bound> y where.
    let (impl_generics, ty_generics, where_clause) = ast.generics.split_for_impl();

    // 5. EMITIR: envolver todos los getters en un solo impl.
    let expandido = quote! {
        impl #impl_generics #nombre #ty_generics #where_clause {
            #( #getters )*
        }
    };

    expandido.into()
}
