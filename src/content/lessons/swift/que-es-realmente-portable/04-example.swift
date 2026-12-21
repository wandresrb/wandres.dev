import FoundationEssentials        // sin internacionalizacion, sin ICU, mucho mas ligero

#if canImport(FoundationNetworking)
import FoundationNetworking        // URLSession vive aqui en Linux y en Windows
#endif
#if canImport(FoundationXML)
import FoundationXML               // XMLParser, idem
#endif
