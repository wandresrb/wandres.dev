std::mem::swap(&mut a, &mut b);       // exige &mut a los dos
std::mem::replace(&mut sitio, nuevo); // exige &mut al sitio
std::mem::take(&mut sitio);           // exige &mut al sitio
*sitio = otro_valor;                  // exige &mut al sitio
