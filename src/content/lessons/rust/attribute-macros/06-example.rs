use proc_macro::TokenStream;
use quote::quote;
use syn::{parse_macro_input, ItemFn};

#[proc_macro_attribute]
pub fn cronometrado(_attr: TokenStream, item: TokenStream) -> TokenStream {
    // Parsear la funcion anotada a su AST.
    let funcion = parse_macro_input!(item as ItemFn);

    let firma = &funcion.sig;          // fn nombre(args) -> Ret, con genericos
    let vis = &funcion.vis;            // pub, pub(crate) o nada
    let attrs = &funcion.attrs;        // otros atributos sobre la funcion
    let cuerpo = &funcion.block;       // el bloque { ... } original
    let nombre = &funcion.sig.ident;   // el identificador, para el mensaje

    // Reconstruir la funcion: misma firma, cuerpo envuelto en un cronometro.
    let expandido = quote! {
        #(#attrs)*
        #vis #firma {
            // Un guarda que imprime la duracion al salir del ambito,
            // incluso si el cuerpo retorna antes de tiempo.
            struct __Cronometro(std::time::Instant, &'static str);
            impl Drop for __Cronometro {
                fn drop(&mut self) {
                    eprintln!("{} tardo {:?}", self.1, self.0.elapsed());
                }
            }
            let __guarda = __Cronometro(std::time::Instant::now(), stringify!(#nombre));

            #cuerpo
        }
    };

    expandido.into()
}
