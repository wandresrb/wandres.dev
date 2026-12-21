HStack(alignment: .top) {
    Rectangle().frame(width: 40, height: 40)
    Rectangle()
        .frame(width: 40, height: 80)
        .alignmentGuide(.top) { d in d[.bottom] }
}
