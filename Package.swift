// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "angola-bilhete-de-identidade-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsAngolaBilheteDeIdentidade", targets: ["PublicProjectsAngolaBilheteDeIdentidade"]),
    ],
    targets: [
        .target(name: "PublicProjectsAngolaBilheteDeIdentidade", path: "implementations/swift/Sources/PublicProjectsAngolaBilheteDeIdentidade"),
        .testTarget(name: "PublicProjectsAngolaBilheteDeIdentidadeTests", dependencies: ["PublicProjectsAngolaBilheteDeIdentidade"], path: "implementations/swift/Tests/PublicProjectsAngolaBilheteDeIdentidadeTests"),
    ]
)
