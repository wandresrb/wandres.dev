import DistributedCluster

let sistema = await ClusterSystem("nodoA") { ajustes in
    ajustes.endpoint = Cluster.Endpoint(host: "127.0.0.1", port: 7337)
}

sistema.cluster.join(endpoint: Cluster.Endpoint(host: "127.0.0.1", port: 7338))
try await sistema.cluster.joined(endpoint: semilla, within: .seconds(10))
