struct Perfil: View {
    var body: some View {
        VStack {
            avatar
            Text("William").font(.title)
        }
    }

    // subvista como propiedad computada
    var avatar: some View {
        Image(systemName: "person.circle.fill")
            .font(.system(size: 80))
            .foregroundStyle(.blue)
    }
}
