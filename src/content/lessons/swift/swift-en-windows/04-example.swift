#if os(Windows)
import WinSDK

func rutaDelEjecutable() -> String {
    var buffer = [WCHAR](repeating: 0, count: Int(MAX_PATH))
    let n = GetModuleFileNameW(nil, &buffer, DWORD(buffer.count))
    return String(decodingCString: Array(buffer.prefix(Int(n))), as: UTF16.self)
}
#endif
