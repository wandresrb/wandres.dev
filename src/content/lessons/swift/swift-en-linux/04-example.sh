FROM swift:6.2 AS build
WORKDIR /src
COPY . .
RUN swift build -c release --static-swift-stdlib

FROM swift:6.2-slim
COPY --from=build /src/.build/release/servidor /usr/local/bin/
CMD ["servidor"]
