# Que versiones se resolvieron de verdad y quien las pidio
./gradlew :app:dependencies --configuration releaseRuntimeClasspath

# Por que una dependencia concreta acabo en la version que acabo
./gradlew :app:dependencyInsight --dependency kotlinx-coroutines-core \
  --configuration releaseRuntimeClasspath
