import AVKit

struct Reproductor: View {
    @State private var reproductor = AVPlayer(url: URL(string: "https://ejemplo.com/v.m3u8")!)

    var body: some View {
        VideoPlayer(player: reproductor) {
            Text("EN DIRECTO")
                .font(.caption.bold())
                .padding(6)
                .background(.red, in: Capsule())
                .padding()
        }
        .aspectRatio(16/9, contentMode: .fit)
        .onDisappear { reproductor.pause() }
    }
}
